---
title: Backup and restore
audience: operator
area: op-recover
tickets: [OPS-02]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [infrastructure/scripts/sovereign-backup.mjs, infrastructure/scripts/sovereign-restore.mjs, infrastructure/scripts/restore-drill.mjs, infrastructure/scripts/pg-backup-prune.mjs, infrastructure/scripts/pg-pitr-drill.mjs, infrastructure/scripts/pg-backup-rules.mjs, infrastructure/compose/compose.yaml, infrastructure/compose/compose.backup.yaml, infrastructure/compose/postgres/backup/base-backup.sh, infrastructure/compose/postgres/backup/archive-wal.sh, infrastructure/compose/postgres/backup/offsite.sh, infrastructure/compose/postgres/upgrade-roles.sh, workers/workflow/scripts/build-sovereign-tools.mjs, workers/workflow/src/tools/recipient-key.ts, workers/workflow/src/tools/open-parts.ts, workers/workflow/src/tools/seal-parts.ts, workers/workflow/src/ledger-backlog.ts, workers/workflow/src/redrive.ts, workers/workflow/src/migrate.ts, packages/sovereign/src/backup.ts, packages/storage/src/index.ts, packages/database/migrations/0422_restore_auth_authority.sql, packages/database/migrations/0921_restore_open_sessions.sql, packages/application/src/restore-reconcile.ts, packages/database/migrations/0905_api_keys_and_webhooks.sql]
tests: []
needs_walkthrough: true
---

# Backup and restore

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**A wrong command on this page can lose data.** Nobody has run this page from start to finish, so do it first on a separate copy of your install, with a backup you can afford to lose. Nothing here says how long a restore takes or how much you could lose. Measure both on your own copy.

## What has to be backed up together

| What | Where it lives | Why it has to come along |
|---|---|---|
| The `ensemus` database | `postgres` | Everything people made, and who may see it |
| The `temporal` and `temporal_visibility` databases | `postgres` | Running work and paused approvals. Without them, unfinished work looks finished, and it gets marked as failed |
| The files | The `ensemus` bucket in `objects` | The database holds only each file's name, size and hash |
| The secrets | `.local/secrets` | A backup without the old `sealing_private_key.pem`, `temporal_codec_key` and `auth_secret` comes back with credentials and running work nobody can open |
| Your settings | `.local/ensemus.env`, any overlay file you use, and the commit you run | The restore has to run the same release with the same settings |

The files are taken after the databases, so every file the backup's database names is there too, unless someone deleted it in between. Files added in between are extra, and a restore lists them.

**No backup holds the record of deletions.** The product keeps it in the same bucket, under `tombstone-ledger/`, and leaves it out on purpose. An old copy of that record would forget newer deletions. So keep the store you have, and never roll that folder back. [After a restore](after-a-restore.md) uses it to keep deleted files deleted.

**No backup holds your secrets either.** Copy `.local/secrets` yourself, encrypted, to a different place from the backups. See [Secrets and key rotation](secrets.md). The proxy's own certificate authority, in the `caddy-data` volume, is also in neither backup. Without it the proxy makes a new one, and people have to trust that one.

## The two ways, and which is yours

| | Sealed backup | Scheduled PostgreSQL backup |
|---|---|---|
| What runs it | `sovereign-backup.mjs`, by hand | `compose.backup.yaml`, on a timer you set |
| What it holds | The three databases, the files, any license documents you name, and hashes of your settings files | The PostgreSQL server only, with all three databases at one moment. No files |
| Encrypted | Yes, to a public key. Only the private key opens it | No |
| A live restore | Yes, with `sovereign-restore.mjs` | **No finished procedure.** It has a drill on a scratch server |
| Which install | Any install from [Installing with Docker Compose](install-compose.md), in all three modes | The same, as an addition |

**Use the sealed backup as your real one.** Add the scheduled one if you want more frequent copies of the database, and treat it as extra.

Do not use a plain `pg_dump` and `pg_restore` in place of either. That route skips the step that signs everyone out and holds the install closed for review.

## Sealed backup: set up once

You need Node.js 24, and a copy of the repository at the commit you run, with its packages installed. An offline bundle does not carry these two scripts, so a bundle site needs that copy as well. Run everything from the top folder, with the `compose` helper from [Installing with Docker Compose](install-compose.md).

```sh
pnpm install --frozen-lockfile
node workers/workflow/scripts/build-sovereign-tools.mjs
```

**Make the key pair on a different machine,** one that keeps no backups. Copy the folder `workers/workflow/dist/tools` there first. It needs only Node.js 24:

```sh
node workers/workflow/dist/tools/recipient-key.mjs --out backup-private.pem
```

It prints `public key:` and `key id:`. Put the public key's text alone in a file named `backup-public.txt`, and bring only that file to the host. **If you lose the private key, no backup made for it can be opened.** The tool never writes over an existing key, and answers `OUT_EXISTS`.

**Tell the scripts about your settings.** They start Docker Compose without your settings file, and have no option for it. In every shell where you use them, run this first. Without it they use the default settings:

```sh
export COMPOSE_ENV_FILES="$PWD/.local/ensemus.env"
```

**Let the host reach the file store.** The store is not published. Open it to this host alone, with a small file of your own:

```sh
cat > .local/store-port.yaml <<'EOF'
services:
  objects:
    ports: ['127.0.0.1:58333:8333']
EOF
compose -f .local/store-port.yaml up -d --no-deps --wait objects
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:58333
```

This recreates the store container, so files are unavailable for a moment. Any number other than `000` means the host reaches it. The port closes again the next time you run `compose up -d objects` without that file.

## Take a sealed backup

People can keep working while it runs.

**1. Empty the queue of deletions.** A deletion that has not reached the record yet is one a restore could not put back.

```sh
compose exec dispatcher node dist/redrive.js
compose run --rm --no-deps dispatcher node dist/ledger-backlog.js
```

The first command tries every event again that the dispatcher had given up on, and not only deletions. So skip it if you know of one that must not run. The second logs `tombstone_ledger.backlog`. Go on when `queued` and `dead` are both `0`.

**2. Take it.** The folder must not exist yet.

```sh
node infrastructure/scripts/sovereign-backup.mjs \
  --out /backups/2026-12-18 \
  --recipient backup-public.txt \
  --release "$(git rev-parse --short=12 HEAD)" \
  --schema-version "$(node -p 'require("./packages/database/migrations/meta/_journal.json").entries.at(-1).tag')" \
  --project ensemus \
  --object-endpoint http://127.0.0.1:58333 \
  --object-access-key-file .local/secrets/objects_access_key \
  --object-secret-key-file .local/secrets/objects_secret_key \
  --config-file .local/ensemus.env
```

- **`--release` takes at most 32 characters,** and `--schema-version` at most 128. A longer one is refused at once, before anything is copied. A full commit hash is too long for the first.
- **`--project`** is the name shown by `docker compose ls`. It is `ensemus` unless you changed it.
- **`--compose-file`** names each Compose file you run with. Give every one, starting with `infrastructure/compose/compose.yaml`, if you use an overlay.
- **`--bucket`** is needed if `OBJECT_STORAGE_BUCKET` is not `ensemus`.
- **`--config-file`** keeps a hash of the file and not the file. **`--license-file`** keeps the document itself. You can give each more than once.

Success is exit 0, with a last line whose event is `sovereign_backup.finished`. Write down its `backup_id`, its `manifest_sealed_sha256` and the folder.

**3. Check it, where the private key is.** Copy the backup folder to that machine, and give the paths it has there. This opens every part and compares every hash. It writes nothing.

```sh
node workers/workflow/dist/tools/open-parts.mjs verify \
  --backup /backups/2026-12-18 --key backup-private.pem
```

Success is exit 0 and one line of JSON. **A backup nobody has opened is not yet a backup.** A good check shows that the parts are whole. Only a restore on a separate copy shows that it can be used.

**4. Copy the folder to another place.** Nothing does that for you, nothing runs this on a timer, and nothing removes old ones. To remove one, delete its whole folder, after you have checked a newer one. That cannot be undone.

### When it refuses

| What it prints after `Refused:` | What it means | What to do |
|---|---|---|
| `TOOL_NOT_BUILT_seal-parts` | The tools are not built, or were built from an older release | Run `build-sovereign-tools.mjs` |
| `MISSING_` and a name | That option is missing | Add it |
| `RELEASE_NOT_1_TO_32_CHARACTERS`, `SCHEMA_VERSION_NOT_1_TO_128_CHARACTERS` | That name is too long. Nothing was taken | Give a shorter one |
| `OUT_FOLDER_EXISTS` | It never writes into an existing folder | Name a new one |
| `LEDGER_BACKLOG_NOT_DRAINED` | Deletions are still waiting | Do step 1. `--accept-ledger-backlog` goes on anyway, and then those deletions can come back after a restore |
| `COMPOSE_FAILED_run` | Compose could not start the check. Often the settings or the project name are wrong | Check `COMPOSE_ENV_FILES` and `--project` |
| `DUMP_FAILED_` and a database | PostgreSQL stopped the copy | Read `compose logs postgres`. Delete this folder and start again |
| `BACKUP_FAILED`, or a short code | Something else stopped it, such as the store not answering | The folder is not a backup. Delete it and start again |
| `WRONG_KEY`, from the check | It was sealed to another key, and the message names which. If it names your own key, the backup's list is damaged | Use that key's private half, or another backup |
| `PART_HASH_DIFFERS`, `PART_SIZE_DIFFERS` or `FILE_NOT_LISTED`, from the check | The folder was damaged or changed | Do not use it |

## Restore a sealed backup

**This replaces all three databases.** Everything written since the backup is lost. Emails, messages and payments sent since then stay sent, and the restored database does not know about them.

### Before you start

- **Take a new sealed backup of what you have now, if it can still be read.** It is your only way to look at it later.
- **Run the same release the backup was taken on.** For an older one, read [Rolling back a release](rollback.md) first, because this restore does not empty the databases.
- **Put back the old secrets** in `.local/secrets`, if this is a new host. Do not generate new ones.
- **Check that the record of deletions is there.** If you restore into the store that was running, it is. If the store is new, copy `tombstone-ledger/` from the old store before Step 2, as new as you can get it. No script here does that, so use an S3 tool of your own. The new store needs its bucket first, as in Step 1. **If that folder is lost, files deleted after the backup come back,** and no command can tell you which.
- **Close other database sessions.** The script looks for every login the product has, except the one it uses itself, `ensemus_migrator`. If one is still connected, it stops before it replaces anything. This should list no rows once everything is stopped:

```sh
compose exec postgres psql -U postgres -d postgres -c \
  "select usename, application_name, count(*) from pg_stat_activity
   where usename like 'ensemus_%' group by 1, 2"
```

### Step 1: stop everything but the two stores

```sh
compose --profile '*' stop
compose -f .local/store-port.yaml up -d --no-deps --wait postgres objects
```

Give the first command every `-f` file you run with, because it stops only what those files name. Now the site is down for everyone. Run the query above.

On a new host, where PostgreSQL and the store have just started empty, also create the logins that the database setup does not create, Temporal's tables, and the bucket. If you use work across organizations, run `compose --profile federation run --rm provision-federation` before the last one:

```sh
compose run --rm provision-roles
compose run --rm --no-deps temporal-schema
compose run --rm --no-deps migrate
```

Without the first, the restore stops at `RESTORE_FAILED_ensemus`, because the backup names a login that does not exist. The last one creates the bucket, which the restore does not do. It also makes empty tables, and Step 2 replaces them.

### Step 2: restore

**This is the command that overwrites.** You have to write the project's name twice, to show you mean it. Without `--project` the script uses `COMPOSE_PROJECT_NAME`, or else `ensemus`, so check the name with `docker compose ls`. Give every `--compose-file` you run with.

```sh
node infrastructure/scripts/sovereign-restore.mjs \
  --backup /backups/2026-12-18 --key backup-private.pem \
  --project ensemus --replace-databases-of ensemus \
  --object-endpoint http://127.0.0.1:58333 \
  --object-access-key-file .local/secrets/objects_access_key \
  --object-secret-key-file .local/secrets/objects_secret_key
```

It works in this order:

1. Opens and checks the whole backup. A damaged one stops here, with nothing changed.
2. Stops every service except `postgres` and `objects`, and checks that none is left.
3. Replaces `ensemus`, then `temporal`, then `temporal_visibility`. Each one is whole or not at all.
4. Runs any migrations the backup is missing, then closes sign-in for the whole install.
5. Removes every session from the backup.
6. Writes the files back. It skips a file with an entry in the record of deletions, and prints `sovereign_restore.left_out_as_tombstoned`. It writes over a file with the same key. It does not delete newer files.

Success is exit 0, with a last line whose event is `sovereign_restore.finished`. **Write down `auth_restore_generation`, `backup_id` and `manifest_sealed_sha256`.** The next page needs all three. Then take the private key off this host.

### Step 3: do not start anything yet

**The install is closed on purpose, and starting it does not open it.** Go to [After a restore](after-a-restore.md) and follow it in order. `web`, the workers and above all the connector worker stay stopped until that page says so.

### When the restore stops

| What it prints after `Refused:` | What has changed | What to do |
|---|---|---|
| `REPLACE_DATABASES_OF_DOES_NOT_NAME_THE_PROJECT` | Nothing | Give `--project` and `--replace-databases-of` the same name |
| `WRONG_KEY`, `PART_HASH_DIFFERS`, `PART_SIZE_DIFFERS`, `FILE_NOT_LISTED` | Nothing | Use the right key, or another backup |
| `RESTORE_READERS_STILL_RUNNING` | Services are stopped | Stop what is left, then run it again |
| `RESTORE_READERS_STILL_CONNECTED` | Services are stopped | The line above it names the logins. Close those sessions, then run it again |
| `RESTORE_FAILED_ensemus` | Services are stopped. That database is as it was | Read `compose logs postgres`. A missing login or a newer database can cause this |
| `RESTORE_FAILED_temporal`, `RESTORE_FAILED_temporal_visibility` | **The databases before it were already replaced.** Sign-in is not closed yet | Start nothing. Fix the cause, then run the whole command again |
| `COMPOSE_FAILED_run`, with a code that starts `AUTH_RESTORE_` | **The databases were replaced** | Start nothing. Fix the cause, then run the whole command again. `AUTH_RESTORE_KEY_REFUSED` points at `auth_secret` |
| Any other code, after a `sovereign_restore.step` line | **At least one database was replaced,** and the files may be only partly written | Start nothing. Fix the cause, such as a store that does not answer, then run the whole command again |
| `BACKUP_HELD_KEYS_NEVER_RESTORED` | Everything else was restored | The backup held entries of the record of deletions, which it never should. They were not written. Ask who made it |

Running the command again is safe. Each run starts over and gives a new `auth_restore_generation`, and only the newest one counts.

## Scheduled PostgreSQL backups

`compose.backup.yaml` copies the whole PostgreSQL server on a timer, and each finished piece of its log in between. **It holds no files and none of `.local/secrets`, and it is not encrypted.** Anyone who can read the bucket can read the database. Secrets people saved in the product are sealed in it, and need the private sealing key to open. A backup from before migration 0919 also holds the signing secrets of webhooks to other systems as plain text.

Add your own numbers to `.local/ensemus.env`. Compose refuses to start without the first four, and these are only examples:

```text
ENSEMUS_BACKUP_INTERVAL_SECONDS=86400
ENSEMUS_BACKUP_LOCAL_KEEP=3
ENSEMUS_BACKUP_ARCHIVE_TIMEOUT_SECONDS=300
ENSEMUS_BACKUP_SHIP_INTERVAL_SECONDS=300
```

| Setting | What it does | Allowed |
|---|---|---|
| `ENSEMUS_BACKUP_INTERVAL_SECONDS` | Time between full copies | 3600 to 2678400 |
| `ENSEMUS_BACKUP_LOCAL_KEEP` | Full copies kept on this host | 1 to 365 |
| `ENSEMUS_BACKUP_ARCHIVE_TIMEOUT_SECONDS` | Closes a quiet log file after this long, so it can be copied | Your choice |
| `ENSEMUS_BACKUP_SHIP_INTERVAL_SECONDS` | Time between copies to the bucket | 60 to 86400 |
| `ENSEMUS_BACKUP_BUCKET` | The bucket. The default is `ensemus-backups` | A bucket name |
| `ENSEMUS_BACKUP_OBJECT_ENDPOINT` | The store it copies to | The default is this install's own `objects` |
| `ENSEMUS_BACKUP_OFFSITE` | `off` lets this host delete old log files before they are copied | `on`, the default, or `off` |

**By default the "offsite" copy lands in the store on the same host.** If the host is lost, so is the copy. Point `ENSEMUS_BACKUP_OBJECT_ENDPOINT` at a store somewhere else, with that store's keys in `objects_backup_access_key` and `objects_backup_secret_key`.

**The bucket has to exist first.** Nothing creates it. For this install's own store, run this. It is the normal migration job, which finds nothing to do and then creates the bucket you name:

```sh
compose run --rm --no-deps -e OBJECT_STORAGE_BUCKET=ensemus-backups migrate
```

Then start it. PostgreSQL restarts, so people are interrupted for a moment:

```sh
compose -f infrastructure/compose/compose.backup.yaml up -d --wait --wait-timeout 300
```

From now on, give both files to every `compose up`. Without the second, PostgreSQL stops copying its log.

**If you make the database folder again, the copying goes on.** Each database has a folder of its own in the archive, named by the number PostgreSQL gave it, so the new one cannot collide with the old. The old one's copies stay until the new one has taken as many full copies as you keep. One case still stops it: a database folder put back from a disk snapshot is the same database at an earlier moment. The archive then refuses its files with `DIFFERENT_FILE_ALREADY_ARCHIVED`, and you need help before the disk fills.

### See that it works

```sh
compose -f infrastructure/compose/compose.backup.yaml logs --tail 40 pg-backup pg-backup-offsite postgres
compose exec postgres psql -U postgres -c \
  "select archived_count, last_archived_time, failed_count, last_failed_time from pg_stat_archiver"
```

Look for `pg_backup.completed` and `pg_offsite.shipped`. **A growing `failed_count` is urgent:** PostgreSQL keeps every log file it could not copy, until the disk is full. `pg_backup.failed`, `pg_offsite.failed` and `pg_archive.refused` each need someone to look the same day.

### Rehearse it

The drill restores onto a scratch server beside the live one. It only reads the live server, and it removes the scratch server afterwards.

```sh
node infrastructure/scripts/pg-pitr-drill.mjs --project ensemus --skip-reconcile \
  --record pitr-drill-1.json
```

Add `--source offsite` to use the copy in the bucket, or `--target-time` with a time such as `2026-12-18T09:00:00Z`. Exit 0 means the scratch server recovered and its checks passed. Exit 1 means something did not, and the record says what. Exit 2 means it refused to start. `TARGET_TIME_NOT_REACHED` means nothing in the archive is as late as the time you gave, so give an earlier one.

Without `--skip-reconcile` it also runs the report from [After a restore](after-a-restore.md), which always asks for attention on an install with an organization. So it then ends with exit 1, even when recovery worked.

### Going live from one of these

**There is no finished procedure, so do not do it alone.** The step that closes sign-in after a restore needs the ID and hash of a sealed backup, and this kind has neither. A database brought back this way would still believe it is open, with its old sessions. Keep people out, and ask whoever supports your install.

### Remove old copies from the bucket

The copier never deletes. This does, with your numbers, and first only shows its plan:

```sh
node infrastructure/scripts/pg-backup-prune.mjs --keep-count 7 --keep-days 30 \
  --object-endpoint http://127.0.0.1:58333 \
  --object-access-key-file .local/secrets/objects_access_key \
  --object-secret-key-file .local/secrets/objects_secret_key
```

If you changed `ENSEMUS_BACKUP_BUCKET`, add `--bucket` with its name. If the copies go to another store, give that store's address and keys. It prints `pg_backup_prune.plan` and changes nothing. A copy stays if it is one of the newest `--keep-count`, or finished within `--keep-days`. The newest one always stays. Log files stay while a copy of the same database that is kept still needs them. **Adding `--apply` deletes the rest for good.** If it cannot read the details of one copy, it deletes nothing. It refuses a bucket that keeps old versions, where the store's own rules have to do this.

## Rehearse a whole restore

`restore-drill.mjs` restores a sealed backup into an empty project and writes a record. **It first deletes every container and volume of the project you name,** so it accepts only a name with `drill` in it. Never point it at the store of your real install, because it writes the backup's files there.

**Run it on a separate host,** because it uses the same network addresses as your install. Put the secrets from the time of the backup in its `.local/secrets`. The drill needs you at a terminal, and an empty folder that only you can open. Set `COMPOSE_ENV_FILES` first, and make the small file for the store, both as above:

```sh
node infrastructure/scripts/restore-drill.mjs \
  --project ensemus-drill --wipe-project ensemus-drill \
  --backup /backups/2026-12-18 --key backup-private.pem \
  --record drill-1.md --review-directory "$(mktemp -d)" \
  --object-endpoint http://127.0.0.1:58333 \
  --object-access-key-file .local/secrets/objects_access_key \
  --object-secret-key-file .local/secrets/objects_secret_key \
  --compose-file infrastructure/compose/compose.yaml --compose-file .local/store-port.yaml
```

It starts empty stores, creates the product's logins and the bucket, and restores the backup. Then it asks you for the review in [After a restore](after-a-restore.md), waits out the 15 minutes, and runs the report and Step 4 of that page. It starts no site. Nobody has run it to the end yet.

- **It does not create a login you made by hand,** such as the optional `ensemus_marketplace`. With a backup that names one, the restore stops at `RESTORE_FAILED_ensemus`.
- **An empty store has no record of deletions,** so the drill does not show that deleted files stay deleted.

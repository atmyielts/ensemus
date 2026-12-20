---
title: Rolling back a release
audience: operator
area: op-recover
tickets: [OPS-03]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [packages/database/src/migrate.ts, workers/workflow/src/migrate.ts, packages/sovereign/src/bundle.ts, workers/workflow/src/tools/install-bundle.ts, infrastructure/compose/compose.yaml, infrastructure/compose/postgres/10-provision.sh, infrastructure/compose/postgres/provision.sql, infrastructure/compose/postgres/upgrade-roles.sh, infrastructure/compose/postgres/backup/archive-wal.sh, infrastructure/compose/postgres/backup/offsite.sh, infrastructure/scripts/sovereign-restore.mjs, infrastructure/scripts/restore-drill.mjs, infrastructure/scripts/upgrade-gate.mjs, tests/replay/replay.test.ts]
tests: []
---

# Rolling back a release

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**There is no undo.** Migrations only go forward, and no release comes with a way to reverse its own. So once an upgrade has changed the database, going back means restoring the backup from before it. **Everything written since that backup is lost.** Emails and payments sent since then stay sent.

Often it is better to stay on the new release and fix what is wrong. Ask for a corrected release first, if you can wait for it.

For an install made from a bundle, start with [Offline upgrades and maintenance lapse](offline-upgrades.md). Then come back here for how to empty the databases.

## Which case is yours

| What happened | What you can do |
|---|---|
| The upgrade stopped before `migrate`, or `migrate.failed` and the number of migrations is the same as before | Start the old release again. Nothing is lost. See below |
| `migrate.done`, and the new release changed no migration | Start the old release again, with care. See below |
| `migrate.done`, and the new release changed migrations | Restore the backup from before the upgrade. See below |
| `migrate.failed`, and the number of migrations went up | The same as the row above |

**`migrate.failed` alone does not say which case is yours,** because the job can fail after the migrations went in. Count them, as in Step 5 of [Upgrading a release](upgrade.md). If you did not write down the number from before, treat yours as a case that needs the backup.

To tell the two `migrate.done` cases apart, compare the old commit with the new one. If this lists any file, you need the backup:

```sh
OLD="$(cat .local/release-before-upgrade.txt)"
git diff --name-only "$OLD" HEAD -- packages/database/migrations
```

**Nothing stops you from starting an old release on a newer database, so you have to.** The old migration job finds nothing to do and says `migrate.done`. The old code then runs on tables it was not written for, and can write wrong data without any error. No test covers that.

## Start the old release again

Only for the first two cases. The images are the ones you kept in [Upgrading a release](upgrade.md). If they are gone, run `compose build` after the checkout.

```sh
compose --profile '*' stop
git checkout "$OLD"
docker image tag ensemus/web:before-upgrade ensemus/web:local
docker image tag ensemus/worker:before-upgrade ensemus/worker:local
compose up -d --wait --wait-timeout 300
```

Leave the secret files you added. The old release does not read them. Then check the site as in the upgrade page.

**In the second case, work that started on the new release may not go on.** The old code may not be able to read its history. The project tests old histories on new code, and never the other way round. Before you go back, let that work finish, or stop it. Work that gets stuck stays `running` and repeats an error in `compose logs worker`.

## Restore the backup from before the upgrade

**This deletes the current database. Read all of it before you start, and rehearse it on a separate host.** Nobody has run these steps.

You need the sealed backup from Step 2 of the upgrade, its private key, and the secrets from that time.

### 1. Keep a copy of where you are now

Close the site and start only the two stores, with the commands in Step 2 of [Upgrading a release](upgrade.md). Then take a sealed backup with the new release's own scripts, as in [Backup and restore](backup-and-restore.md). This is your only way to look at recent work later. **Check both backups with the private key. If either one fails, stop here.**

### 2. Switch to the old release

```sh
compose --profile '*' stop
git checkout "$OLD"
docker image tag ensemus/web:before-upgrade ensemus/web:local
docker image tag ensemus/worker:before-upgrade ensemus/worker:local
pnpm install --frozen-lockfile
node workers/workflow/scripts/build-sovereign-tools.mjs
```

The restore runs the old release's migrations and tools, so this has to come first.

### 3. Empty the databases

The restore removes only what the backup holds. What the newer release added stays in the way, and the restore then stops with `RESTORE_FAILED_ensemus`, or leaves tables behind that break the next upgrade. So the backup has to go into empty databases.

**If you use `compose.backup.yaml`, check the old release first.** The new database starts its log names again. A release that keeps a folder for each database in the archive goes on copying. An older one refuses the first name it already holds, and then PostgreSQL keeps every log file until the disk is full. This prints a number above `0` if the old release has those folders:

```sh
grep -c pg_controldata infrastructure/compose/postgres/backup/archive-wal.sh
```

If it prints `0`, do not start with that file again until its archive and its bucket are new and empty. This page has no tested steps for that, so ask whoever supports your install, and keep the old copies until then.

**The next commands delete all three databases for good.** They leave the files and the record of deletions alone:

```sh
compose rm --stop --force postgres
docker volume rm ensemus_postgres-data
```

`ensemus` in the second line is the project's name from `docker compose ls`. **Never use `compose down -v` here.** It also deletes every file, and the record that keeps deleted files deleted.

Now start PostgreSQL again. On an empty folder it creates the databases and the logins from your secret files. The other two commands add what that leaves out:

```sh
compose -f .local/store-port.yaml up -d --no-deps --wait postgres objects
compose run --rm provision-roles
compose run --rm --no-deps temporal-schema
```

If you use work across organizations, also run `compose --profile federation run --rm provision-federation`.

### 4. Restore, then review

Follow [Backup and restore](backup-and-restore.md) from its Step 2, with the backup from before the upgrade. Then follow [After a restore](after-a-restore.md) to its end. Do not start the site before that page says so.

Two things to expect:

- **Files added since that backup are still in the store.** The report lists them as `OBJECT_UNREFERENCED`. Nothing deletes them.
- **Files deleted since that backup stay deleted,** because the record of deletions was not rolled back.

### 5. If it does not work

The backup from part 1 brings you back to the new release. Check out the new commit, run `compose build` and the last two commands of part 2, empty the databases again as in part 3, and restore that one.

## What a rollback cannot do

- **Bring back work done since the backup.** It can only be read from the backup in part 1, by restoring that on another host.
- **Call back anything sent,** or stop it going twice. [After a restore](after-a-restore.md) has the steps for that.
- **Roll back one organization.** The whole install goes back together.

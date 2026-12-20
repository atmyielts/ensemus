---
title: Upgrading a release
audience: operator
area: op-recover
tickets: [WORK-06]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [infrastructure/compose/compose.yaml, infrastructure/compose/postgres/upgrade-roles.sh, infrastructure/compose/postgres/upgrade-roles.sql, infrastructure/compose/postgres/upgrade-roles-workers.sql, infrastructure/compose/postgres/upgrade-roles-m8.sql, infrastructure/compose/postgres/upgrade-roles-mail.sql, infrastructure/scripts/generate-install-secrets.mjs, infrastructure/scripts/generate-test-secrets.mjs, infrastructure/scripts/check-compose-secrets.mjs, infrastructure/scripts/upgrade-gate.mjs, workers/workflow/src/migrate.ts, packages/database/src/migrate.ts, packages/telemetry/src/index.ts, packages/database/migrations/0700_worker_login_roles.sql, packages/database/migrations/0004_work_integrity.sql, packages/workflows/src/workflows.ts, packages/workflows/src/agent-run.ts, packages/workflows/src/process-run-workflow.ts, tests/replay/replay.test.ts, package.json, docs/05-operations/05-container-deployment-runbook.md]
tests: []
needs_walkthrough: true
---

# Upgrading a release

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

This moves an install made with [Installing with Docker Compose](install-compose.md) to a newer commit. For an install made from a bundle, use [Offline upgrades and maintenance lapse](offline-upgrades.md) instead.

**An upgrade changes the database, and no command changes it back.** The only way back is the backup you take in Step 2. So do not start without one, and try the upgrade on a separate copy first.

The site is closed from Step 2 to Step 6. Nothing here says for how long, because that depends on your host and your data.

Run everything from the top folder of the repository, with the `compose` helper from the install page. Give it the same `-f` files and `--profile` options you normally run with.

## Step 1: get ready

**Write down what runs now,** and keep its images under another name. The new build takes over the old names:

```sh
git rev-parse HEAD | tee .local/release-before-upgrade.txt
docker image tag ensemus/web:local ensemus/web:before-upgrade
docker image tag ensemus/worker:local ensemus/worker:before-upgrade
```

If you set `ENSEMUS_WEB_IMAGE` or `ENSEMUS_WORKER_IMAGE`, use those names instead.

**See what the new release changes in the database.** Put the new commit in `NEW`:

```sh
git fetch
git diff --name-only HEAD "$NEW" -- packages/database/migrations
```

If it lists nothing, the database stays as it is, and going back is simpler. Keep the answer for [Rolling back a release](rollback.md).

**Let outside actions finish.** An upgrade does not need it, but a clean start is easier to check. Look at how many are waiting, as in [The connector worker](connector-worker.md).

**From a very old install only:** if the database is older than the migration `0004_work_integrity`, every plan that is running or waiting for approval has to finish or be stopped first. Otherwise it ends later without moving its work, and reports nothing. No install that old is known.

## Step 2: close the site and back up

Empty the queue of deletions first:

```sh
compose exec dispatcher node dist/redrive.js
compose run --rm --no-deps dispatcher node dist/ledger-backlog.js
```

The first command also tries again every other event that the dispatcher had given up on. Run the second until `queued` and `dead` are both `0`. Only then stop everything, and start the two stores:

```sh
compose --profile '*' stop
compose -f .local/store-port.yaml up -d --no-deps --wait postgres objects
```

The small file in the last line is from [Backup and restore](backup-and-restore.md).

**Take a sealed backup now, and check it with the private key,** as on that page. Use the old release for this, so do not change the commit yet. Copy `.local/secrets` and `.local/ensemus.env` too. A backup taken while people still work loses what they did after it, so take it after the stop.

## Step 3: get the new release

```sh
git checkout "$NEW"
compose config --quiet
compose config --format json | node infrastructure/scripts/check-compose-secrets.mjs
```

**A newer release can need secret files your install does not have.** The check names them. The main command that makes secrets refuses a folder that exists, so add only the missing ones. Never replace a file that is there.

- **`evaluation_signing_key.pem` and `evaluation_public_key`:** run `node infrastructure/scripts/generate-install-secrets.mjs --add-evaluation-key`.
- **The pair for `agent`, `worker`, `connector`, `knowledge` or `mailer`,** such as `db_worker_password` and `db_worker_url`: make both with the same password, as below. Step 5 creates the login from them.
- **Anything else:** see [Secrets and key rotation](secrets.md).

```sh
ROLE=worker
PASSWORD="$(openssl rand -hex 24)"
printf '%s' "$PASSWORD" > ".local/secrets/db_${ROLE}_password"
printf '%s' "postgres://ensemus_${ROLE}:${PASSWORD}@postgres:5432/ensemus" > ".local/secrets/db_${ROLE}_url"
chmod 644 ".local/secrets/db_${ROLE}_password" ".local/secrets/db_${ROLE}_url"
```

Check that neither file exists before you run that, because it writes over them. Then run the check again until it names nothing.

## Step 4: build

```sh
compose build
```

Build with every `--profile` you use. Nothing has changed in the database yet. If the build fails, you can go back by checking out the old commit and tagging the old images again, as in [Rolling back a release](rollback.md).

## Step 5: change the database

Write down how many migrations the database has now. You need the number if the next part fails:

```sh
compose exec postgres psql -U postgres -d ensemus -Atc "select count(*) from drizzle.__drizzle_migrations"
```

**From here, only the backup brings you back.** Run these one after the other, and stop at the first that fails:

```sh
compose run --rm provision-roles
compose run --rm migrate
```

The first creates database logins that a newer release needs, and sets five passwords to match your files. It can run any number of times. If you use work across organizations, also run `compose --profile federation run --rm provision-federation` between the two.

The second applies every missing migration, oldest first. Only one can run at a time. They all go in together or not at all. Success is a line with `migrate.done`. **`migrate.failed` does not prove that the database is still at the old release,** because the job does more work after the migrations. Count again, with the same command. The same number as before means nothing changed. A higher one means the database is already at the new release.

**Do not add `--no-deps` to the second, and do not skip the first.** On an older install the migration then stops, because a login is missing.

| What you see | What it means | What to do |
|---|---|---|
| `ROLE_UNSAFE` from the first command | A login has more rights than it should, or belongs to another role. Someone changed it by hand | Find out who and why. Put the login right before you go on |
| `migrate.failed` with `42704` | A login is missing | Run `provision-roles`, then `migrate` again |
| `migrate.failed` with `28P01` | A password file does not match the database | See [Secrets and key rotation](secrets.md) |
| `migrate.failed` with `FEDERATION_ROLE_NOT_PROVISIONED` | Work across organizations is on, and its login is missing | Run `provision-federation`, then `migrate` again |
| `migrate.failed` with anything else | A migration refused, the database stopped, or the file store did not answer | Read `compose logs postgres objects`, and count the migrations. The old release can start only if the number has not changed, as in [Rolling back a release](rollback.md). Otherwise fix the cause and run `migrate` again |

## Step 6: start, and check

```sh
compose up -d --wait --wait-timeout 300
```

This also updates Temporal's own tables, if its version changed. Start without `--profile connectors`, check, and add it last. Nothing can be sent until then. An approved action waits up to an hour for the connector worker, and then ends as failed.

Check these:

- `compose ps -a` shows what the install page describes, and `compose logs migrate | grep migrate.done` prints a line.
- `docker image inspect ensemus/web:local ensemus/worker:local --format '{{.Id}}'` prints new IDs. Write them down.
- You can sign in, open a work item and download a file.
- A review that was waiting before the upgrade is still there, and someone can decide it. Then its work goes on.
- `compose logs --since 10m web worker knowledge-worker agent-worker dispatcher` shows no repeated error.

If you use `compose.backup.yaml`, start with that file too, or PostgreSQL stops copying its log.

## Work that was under way

Running work and waiting reviews live in Temporal and stay there. When the new worker starts, it reads each one's history and goes on from where it was. Nobody has to start anything again.

That works only if the new code fits the old history. Where a release changes the order of steps, the code keeps the old order for work that had already begun. Two checks stand behind it. They are for whoever makes or tests a release, and neither has been run on your data:

- **`pnpm test:replay`** runs recorded histories against the new code. It needs no server.
- **`pnpm test:upgrade`** starts an older release, pauses a review in it, upgrades, and decides the review on the new one.

**Run `pnpm test:upgrade` only in a separate copy of the repository,** never in the folder of a real install. It builds both releases in a Docker project of its own, and it fills in test secrets in that copy's `.local/secrets`. To name the release you come from, use `node infrastructure/scripts/upgrade-gate.mjs --from` and its commit. Exit 2 means it refused that commit, and says why.

**If work stays `running` and does not move** after an upgrade, look in `compose logs worker` for an error that repeats. Do not delete anything in Temporal. Keep the log, and ask whoever supports your install.

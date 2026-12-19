---
title: After a restore: tombstones and the ledger
audience: operator
area: op-recover
tickets: []
modes: [cloud, byom, sovereign]
status: written_untested
sources: [workers/workflow/src/auth-restore.ts, workers/workflow/src/reapply-command.ts, workers/workflow/src/restore-reconcile-command.ts, workers/workflow/src/restore-reconcile.ts, workers/workflow/src/restore-contributors.ts, workers/workflow/src/dispatcher.ts, packages/application/src/tombstone-ledger.ts, packages/application/src/restore-reconcile.ts, packages/application/src/restore-contributors.ts, packages/application/src/receipts.ts, packages/domain/src/external-action.ts, packages/domain/src/tombstone-ledger.ts, packages/workflows/src/external-action-workflow.ts, packages/workflows/src/external-action-step.ts, packages/database/src/auth-restore-operator.ts, packages/database/src/mailer.ts, packages/auth/src/restore-admission.ts, packages/database/migrations/0422_restore_auth_authority.sql, packages/database/migrations/0545_restore_debt_present_owed_r6restore.sql, packages/database/migrations/0550_raw_restore_active_source_r8restore.sql, packages/database/migrations/0551_raw_restore_active_source_closure_r9restore.sql, packages/database/migrations/0571_platform_mail_security.sql, packages/database/migrations/0700_worker_login_roles.sql, apps/web/src/server/tenant.ts, apps/web/src/server/api.ts, apps/web/src/server/runtime.ts, apps/web/src/server/account-mail-actions.ts, apps/web/src/app/restoring/route.ts, infrastructure/compose/compose.yaml, infrastructure/scripts/restore-drill.mjs, packages/database/src/api-keys.ts, packages/database/src/portal.ts, packages/application/src/outgoing-webhook-pass.ts, packages/application/src/run-retries.ts, packages/database/migrations/0919_public_doors.sql, packages/application/src/public-doors.ts]
tests: []
---

# After a restore: tombstones and the ledger

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

A restored database is an old one. It can believe that a deleted file still exists, that someone who left is still a member, and that an email already sent is still waiting. This page puts those right, in order, before anyone is let back in. **Do the steps in this order, because some of them delete things and some let things be sent again.**

Start here when `sovereign_restore.finished` has been printed, as in [Backup and restore](backup-and-restore.md). Only `postgres` and `objects` are running.

## Two locks, and what people see

**The whole install is closed first.** The restore closes sign-in for everyone. A person has to review who may get in, and then record that. Until then the database refuses `web` and every worker, so do not start them to see whether it works.

**Then each organization has its own lock.** Each deletion leaves a small entry in the file store, under `tombstone-ledger/`. That folder is the ledger, and no backup holds it. If an organization has an entry its database does not know, the database went back in time, and `web` refuses that organization until the entry is dealt with. No setting turns this off.

| Who | What they see while it is closed |
|---|---|
| A person opening the organization | `This organization is being restored`, with status 503 |
| A program using the API | Status 503, and the code `RESTORE_PENDING` |
| You, in the `web` log | `restore_gate.closed`, with the organization and how many entries are missing |

The ways in that need no sign-in check this lock as well. A client portal link looks as if it does not exist. An API key, a rule's address and a shared inbox's address answer 503, so the sender can try again later.

**`worker` checks it too.** While an organization is locked, its rules, schedules, reminders, digests, webhooks and everything else `worker` does for it wait, and it logs `restore_lock.closed` with the organization and how many deletions are missing. Erasing goes on. If the file store does not answer, `worker` treats every organization as locked until it does, and logs `restore_lock.check_failed`. What waited starts again by itself after the lock opens. Something that was already running and is tried only a few times can end as failed, and a person starts it again.

**The other workers do not check it.** Mail and alerts that were already waiting are still sent, and an assistant's run that had already started goes on. So clear every locked organization soon after you open the install.

Other organizations on the same install keep working while one is locked. A running `web` can take up to 30 seconds to notice. If the file store does not answer, `web` keeps its last answer, and lets people in if it has none yet. It logs `restore_gate.check_failed`. So make sure `objects` is healthy before you start `web`.

## Step 1: review who may get in

Everything in this step runs against the database only. Define these once, with the values the restore printed. Use a new, empty folder that only you can open:

```sh
GENERATION="the auth_restore_generation value"
MANIFEST="the manifest_sealed_sha256 value"
REVIEW="$(mktemp -d)"
authority() {
  compose run --rm --no-deps --user "$(id -u):$(id -g)" -v "$REVIEW:/review" \
    migrate node dist/auth-restore.js "$@"
}
```

### What the restore already took away

| What | After the restore |
|---|---|
| Sessions | All removed. Everyone signs in again |
| Recovery codes for the second factor | All emptied. People make new ones |
| Authenticator apps | Kept. They do not work until the waiting time below is over |
| Passwords and sign-in accounts | Kept, as they were at the backup |
| Single sign-on connections | Kept, as they were at the backup |
| Directory sync (SCIM) tokens | All revoked. Issue new ones |
| Invitations not yet accepted, and setup codes not yet used | All revoked. Send new ones |
| Client portal links, API keys, and the addresses of rules, shared inboxes and webhooks | All closed. See [below](#links-and-keys-that-work-without-sign-in) |
| Email confirmation links sent before the restore | Refused |

### Look at what came back

```sh
authority inspect --generation "$GENERATION" --out /review/snapshot-1.json
```

It prints `auth_restore.inspected` with a `security_sha256`, and writes the list into your folder. Put that value in `SECURITY`, as with the two above. It never writes over an earlier file. The list holds IDs, roles and states. It holds no email addresses, only a SHA-256 of each one in lower case, so compare like this:

```sh
printf '%s' 'person@example.invalid' | sha256sum
```

**Compare it with something newer than the backup:** your identity provider, your list of leavers, your own records. The restored database cannot tell you what changed after it was taken. Look for people who have left, admins who were moved down, connections that were switched off, and passwords that were changed because they leaked.

### Take away what should be gone

Skip this if nothing has to change. Write `revocations.json` in that folder, as a list of 1 to 1000 items:

```json
[
  { "kind": "disable_member", "organizationId": "00000000-0000-4000-8000-000000000001", "id": "00000000-0000-4000-8000-000000000002" },
  { "kind": "downgrade_member", "organizationId": "00000000-0000-4000-8000-000000000001", "id": "00000000-0000-4000-8000-000000000003", "role": "member" }
]
```

| `kind` | `id` comes from this list in the snapshot | What it does |
|---|---|---|
| `disable_member` | `memberships` | Shuts the person out of that organization |
| `downgrade_member` | `memberships` | Sets `role` to `member` or `admin` |
| `remove_team_access` | `memberships` | Takes the person out of every team there |
| `deprovision_member` | `ssoLinks`, its `membershipId` | Ends the single sign-on link, and shuts the person out |
| `disable_provider` | `connections` | Switches off that single sign-on connection |
| `revoke_scim` | `scimTokens` | Revokes the token |
| `revoke_invitation` | `invitations` | Revokes the invitation |
| `revoke_password` | `accounts`, where `providerId` is `credential` | Removes the password. The person sets a new one from the forgotten password page, which works only when mail is on |
| `revoke_oauth_tokens` | `accounts`, any other `providerId` | Clears stored tokens. **It does not stop that account from signing in** |

Every item needs an `organizationId`. `accounts` lists none, so for the last two kinds use an organization that person belongs to, from `memberships`.

Nothing here can add a person, a role or a password. The whole file applies, or none of it does. `SECURITY` has to be the value from the last inspection. Afterwards, inspect again into a new file, and put the new value in `SECURITY`:

```sh
authority reconcile --generation "$GENERATION" --snapshot "$SECURITY" --actions /review/revocations.json
authority inspect --generation "$GENERATION" --out /review/snapshot-2.json
```

### Links and keys that work without sign-in

The restore closes all of these too, because one that someone revoked after the backup would otherwise come back to life:

| What | After the restore |
|---|---|
| Client portal links and API keys | All revoked. They cannot be turned back on, so people make new ones |
| Rules with a web address, shared inboxes, and webhooks to other systems | All paused. Each says that Ensemus was restored, and an owner or admin turns on the ones still wanted. Their addresses stay the same |

There is nothing for you to run. Once the install is open, tell each organization's owners and admins that their clients need new links, and that they should look through their rules, shared inboxes and webhooks. **Ask them to check each one against what they had removed or paused since the backup, before they turn it on.** The restored database cannot tell which those were.

### Open the install

Write `review.json` in the same folder, with exactly these fields. The two evidence fields need at least 16 characters each. Say which reports you really looked at, because this file is the record of your decision. Nothing checks whether it is true.

```json
{
  "version": 1,
  "generation": "the auth_restore_generation value",
  "backupId": "the backup_id value",
  "manifestSha256": "the manifest_sealed_sha256 value",
  "securitySha256": "the security_sha256 from the last inspection",
  "reviewer": "A. Example",
  "reviewedAt": "2026-12-18T10:30:00Z",
  "authorityEvidence": "Compared with the staff list and identity provider export of 18 December",
  "inFlightEffectsEvidence": "Mail relay log and payment provider records checked up to 18 December, 10:00 UTC"
}
```

```sh
authority acknowledge --generation "$GENERATION" --manifest "$MANIFEST" \
  --snapshot "$SECURITY" --review /review/review.json
```

Success is `auth_restore.admitted`. **This opens sign-in for the whole install, so do it only after the review.** It refuses for the first 15 minutes after the restore. That is a fixed waiting time in the database, and not a measure of how long your review should take.

| What it prints | What it means | What to do |
|---|---|---|
| `AUTH_RESTORE_COOLDOWN_REQUIRED` | The 15 minutes are not over | Wait, then run it again |
| `AUTH_RESTORE_REVIEW_CHANGED` | The list changed after your inspection, or `review.json` and the command carry different values | Compare the values first. If they match, inspect again, and review again |
| `AUTH_RESTORE_REVIEW_REQUIRED` | `review.json` is missing a field, has an extra one, or has a wrong value | Correct it. `reviewedAt` cannot be in the future |
| `AUTH_RESTORE_GENERATION_CHANGED` | A newer restore started, or a value is from another one | Use the values of the last restore |
| `AUTH_RESTORE_TARGET_MISSING` | An item in `revocations.json` matches nothing. Nothing was applied | Check its IDs |
| `AUTH_RESTORE_OWNER_REPAIR_REQUIRED` | An organization has no active owner left. **No command repairs this** | Get help before you go on. If your own `revocations.json` caused it, restoring again undoes it |
| `AUTH_RESTORE_REVIEW_TOO_LARGE` | More than 10,000 rows of one kind, or 100,000 in all. **No option goes past this** | Keep the install closed, and get help |
| `AUTH_RESTORE_BUSY` | Something else holds the database | Stop it, then run it again |

Keep the folder somewhere private. It is the record of the review.

## Step 2: read the report

Start Temporal, and nothing else. The report asks it which work is still running. **If the Temporal databases were not restored, all unfinished work looks over, and Step 4 marks it as failed.** Check that first.

```sh
compose up -d --wait --no-deps temporal
compose --profile ops run --rm --no-deps restore-reconcile | tee restore-report.txt
```

This changes nothing. It prints one line of JSON for each thing it finds. **It ends with exit 1 on every install that has an organization,** because some checks run only in Step 4 and count as open until then. So read the lines, not the exit status. Exit 2 means an argument was wrong.

| In the report | What it means | What to do |
|---|---|---|
| `entry_unconfirmed` | The ledger says a file or a knowledge source was deleted, and its contents are all still there | Step 3 |
| `entry_to_apply` | A deletion this database does not know, or only partly. Step 4 applies it without asking. It can be a file, a knowledge source, a meeting or a comment | Read each one. If it looks false, Step 3 |
| `entry_invalid` | Something in the ledger folder is not a real entry | Step 3 |
| `RUN_CLOSED` | Work waited on a run that is over. Step 4 marks it failed, and people can try again. An assistant's run also starts again by itself, up to twice, once `worker` is back | Nothing. To hold assistants back, use the stop switch in [Incident runbooks](incidents.md) before Step 6 |
| `RUN_UNKNOWN` | Temporal could not answer. The work is left alone | Get Temporal healthy, then run it again |
| `ACTION_MOVED_TO_UNKNOWN`, `ACTION_NEEDS_REVIEW`, `ACTION_READY_UNATTEMPTED` | Something that goes outside may have gone already | Step 5 |
| `OBJECT_UNREFERENCED`, `OBJECT_WITHOUT_TENANT` | A file with nothing in the database, such as one added after the backup. **It is not deleted** | Decide yourself whether to keep it |
| `BYTES_MISSING`, `BYTES_DIFFER` | The database has a file whose contents are gone or changed | Look for it elsewhere, or tell the people affected |
| `BYTES_UNCHECKED`, `CHECK_FAILED`, `CONTRIBUTOR_FAILED` | It could not look. **That does not mean it is fine** | Fix the cause, then run it again |

`RESTORE_PENDING` in the error means Step 1 is not finished.

## Step 3: decide about the entries

Most entries are applied without asking. If the file's contents are already gone, nothing can be lost. **An entry for a meeting or a comment is also applied without asking,** because there is no file to look for. **The report names every one of these as `entry_to_apply`, and this is your last chance to stop it.** If you suspect a false one, use `--quarantine` as below. An entry that names a whole file, or a whole knowledge source, waits for you, and that organization stays locked, because **someone who got hold of the ledger's storage key could write a false entry to destroy a file.**

You get each entry as `ledgerEntry`. Copy it exactly as printed. Something in the folder with no readable name is only counted, and then `--quarantine` takes its full name in the store, starting with `tombstone-ledger/`. There is no way to say "all of them", on purpose.

| You decide | Use | What happens |
|---|---|---|
| The deletion is real. It happened after the backup | `--confirm` and the entry | **The file is destroyed for good** |
| Nobody deleted that file, meeting or comment | `--quarantine` and the entry | The entry moves to `tombstone-ledger-quarantine/`, the contents stay, and the organization's lock opens |

**How to decide:** ask the organization, or look for the deletion in logs and records from after the backup. If nothing restored this install and it locked by itself, treat every entry as false until someone proves otherwise. See [Incident runbooks](incidents.md).

**`--quarantine` is a judgement too.** If the entry was real, a deleted file is back, and nothing will remind you. It is written to that organization's audit log as `tombstone_ledger.entry_quarantined`. After a false entry, treat the `objects_ledger_*` keys as stolen and change them, as in [Secrets and key rotation](secrets.md).

For many confirmed entries, put one on each line of a file, and mount it. **This is already the deleting command of Step 4, so read that step first:**

```sh
compose --profile ops run --rm --no-deps -v "$PWD/confirm.txt:/tmp/confirm.txt:ro" \
  restore-reconcile node dist/restore-reconcile.js --apply --confirm-file /tmp/confirm.txt
```

One wrong line refuses the whole file, before anything changes.

## Step 4: apply it

**This deletes.** It deletes again every file, knowledge source, comment and meeting content the ledger names, except what waits in Step 3. It marks work as failed where its run is over, and moves unclear outside actions to `unknown`. It sends nothing. Add your decisions from Step 3, and leave out the options you do not need:

```sh
compose --profile ops run --rm --no-deps restore-reconcile \
  node dist/restore-reconcile.js --apply \
  --confirm "an entry exactly as printed" --quarantine "another entry exactly as printed"
```

Then run it once more with `--apply` alone. The second run should change nothing. Exit 0 means nothing needs a person. Exit 1 means something is left, and the report names most of it. Files with nothing in the database keep it at exit 1 until you remove them, so that alone does not stop you. **Do not go on while `ledger` shows `unconfirmed`, `invalid` or `failed` above zero,** because those organizations stay locked.

### Company knowledge

After a restore, nobody can add to company knowledge, and sources that were active cannot be changed or closed, until each is checked against the file store. Nothing does this for you. List what is waiting:

```sh
compose exec postgres psql -U postgres -d ensemus -c \
  "select i.organization_id, i.source_id from lifecycle.raw_source_inventories i
   left join knowledge.sources s on s.organization_id = i.organization_id and s.id = i.source_id
   where i.state = 'restore_debt' and (i.scope_kind = 'organization' or s.state = 'active')
   order by 1, 2 nulls first"
```

A line with no source is the organization itself. Name each organization once, and each of its sources. Each option can be given many times:

```sh
compose --profile ops run --rm --no-deps restore-reconcile \
  node dist/restore-reconcile.js --apply \
  --requalify-organization "$ORG" --requalify-active-source "$ORG/$SOURCE"
```

It prints `restore_reconcile.requalification` for each one. `requalified` is success. `missing` names documents whose contents are gone. `unconfirmed` means it could not tell. The list above goes on showing a source after it was checked, so keep your own notes.

| Option | Use it for |
|---|---|
| `--requalify-organization` with an organization | Lets that organization add knowledge again. Always needed first |
| `--requalify-active-source` with organization/source | An active source whose files are all there |
| `--record-active-source-closure` with organization/source | An active source with a missing or changed file. It can then be closed and deleted, and never added to again |
| `--requalify-source` with organization/source | A source that was already deleted. `present` lists documents whose contents came back |
| `--delete-raw-survivor` with organization/source/document | **Deletes one of those documents for good** |
| `--requalify-artifact` with organization/artifact | A file an assistant made, which was deleted |
| `--requalify-archive` with organization/import/file | A file from an imported archive |

These options are marked in the code as still waiting for a security review by a person.

### The other command

`reapply-ledger.js` does only the ledger part. It takes the same options, except `--apply` and `--record-active-source-closure`. **It acts at once, even with no options,** and deletes again whatever the ledger names and Step 3 does not hold back. Only `--report` makes it change nothing. With `--report` it names the same entries as Step 2, as `tombstone_ledger.entry_unconfirmed` and `tombstone_ledger.entry_to_apply`. It also takes `--confirm`, to show what that would do, and refuses every option that changes something.

**If one organization is locked and nothing was restored, look first.** The first command below changes nothing. It names the entries that wait for you, and the ones it would apply. Decide about both kinds as in Step 3. The second command carries out your decision, **and also applies every other entry the first one named,** so put every false entry in the same command:

```sh
compose run --rm --no-deps worker node dist/reapply-ledger.js --report
compose run --rm --no-deps worker node dist/reapply-ledger.js --quarantine "an entry exactly as printed"
```

It ends with `tombstone_ledger.reported` or `tombstone_ledger.reapplied`, and its counts. Exit 0 means nothing is left. Exit 1 means something is still `failed`, `invalid` or `unconfirmed`, or that a report found something to apply. Exit 2 means it refused before it did anything, such as `NOT_A_LEDGER_ENTRY`, `CONFIRM_FILE_UNREADABLE`, or `REPORT_CHANGES_NOTHING` for a report with an option that changes something.

## Step 5: look at what already went out

**The restore cannot call back an email, a message or a payment, and the restored database can send some of them again.** Nothing in the code stops that, so this step is yours. List what is not settled:

```sh
compose exec postgres psql -U postgres -d ensemus -c \
  "select organization_id, id, status, updated_at from integrations.external_actions
   where status in ('ready', 'sending', 'reconciling', 'unknown') order by 1, 4"
```

| Status | What it can mean | What to do |
|---|---|---|
| `ready`, never tried | **This is also what an action sent after the backup looks like** | Compare with the relay's or provider's own log |
| `ready`, tried before | The earlier try did not go out | Decide whether it should still go |
| `unknown` | It may have gone | The owner settles it on the external actions page, under `Needs a decision` |
| `sending`, `reconciling` | A try is still open. If its run came back with Temporal, the connector worker settles it. With no connector worker, it turns to `unknown` after about an hour. **If its run did not come back, nothing in the product can settle it** | Note it, and check with the provider |

**The safe way is to let the waiting ones run out.** Keep the connector worker stopped in Step 6. An approved action that nobody picks up ends as `failed` with `CONNECTOR_UNAVAILABLE` after an hour, and reaches nobody. Then ask again, with a new approval, only for the ones the provider's log does not show.

**Ensemus's own emails can go twice as well.** A message that was waiting in the backup is still waiting, even if it went out since. Look at the count before you start `mail-worker`:

```sh
compose exec postgres psql -U postgres -d ensemus -c \
  "select status, count(*) from platform.mail_outbox group by 1 order by 1"
```

**Three more things wait in the database and can go twice.** `worker` sends webhooks to other systems, if you turned those on, and carries out waiting Telegram commands. `alert-worker` sends waiting alerts and Telegram replies. To hold the webhooks back, start `worker` without `ENSEMUS_OUTGOING_WEBHOOKS`. A webhook sent twice carries the same event ID, so the receiver can tell.

## Step 6: let people back in

```sh
compose up -d --wait --wait-timeout 300
```

Leave out `--profile connectors`, `--profile mail` and `--profile alerts` for now. This starts `web` and the usual workers, with no `connector-worker`, `mail-worker` or `alert-worker`. Then check:

- `compose ps -a` shows what [Installing with Docker Compose](install-compose.md) describes.
- You can sign in, and open an organization you belong to.
- `compose logs web | grep restore_gate` prints no `restore_gate.closed` after the start.
- A file deleted after the backup is still gone, and a file from before it opens.
- `unknown` actions have been settled, and no `ready` ones are left that you do not want sent.

**Start the connector worker last,** and only after that list is true. See [The connector worker](connector-worker.md). Then start `mail-worker` and `alert-worker`, if you use them.

Tell people which moment the install went back to. Work done after it is gone, and they need to sign in again.

## What cannot be put right

- **Work done after the backup.** It is gone.
- **A deletion that never reached the ledger.** If the queue was not empty when the database was lost, that file is back, and nothing says so.
- **A lost ledger.** If the file store was lost too, files deleted after the backup come back.
- **An email you cannot trace.** Where the relay keeps no log, nobody can tell whether it went.

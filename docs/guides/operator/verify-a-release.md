---
title: Verifying a release
audience: operator
area: op-sovereign
tickets: [FOUND-07]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [infrastructure/scripts/verify-release.mjs, infrastructure/scripts/build-release.mjs, infrastructure/scripts/release-signing.mjs, .github/workflows/ci.yml, docs/06-delivery/05-environment-and-ci-cd.md, docs/06-delivery/evidence/M1-report.md, .nvmrc]
tests: []
---

# Verifying a release

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

A release folder holds a signed manifest and one SBOM for each Ensemus image. `verify-release.mjs` checks them using only Node. It opens no network connection and contacts no one, so you can run it on an isolated machine.

This page is about the release folder. An offline bundle is a different thing with its own check, in [Installing from an offline bundle](offline-install.md). Every mode uses the same images and the same folder, so these steps do not change between Cloud, BYOM and Sovereign. What differs is who runs them: whoever operates the deployment.

## Read this first: what the signature means today

**Unless a real signer is named, every release is a test release, signed with a throwaway key.** No real signer exists today. The manifest says so in its `signing` field, with the value `THROWAWAY-TEST-KEY-NOT-FOR-DISTRIBUTION`. The tool refuses such a release unless you pass `--allow-test-key`, and even then it ends with `OK (test key, not a release)`.

- `build-release.mjs` makes a new key each time it runs, and discards the private half when it ends. The exception is when someone names a real signer, described below.
- It writes the public half into the folder, as `release-signing-public.pem`, and a second copy to `.local/release-trust/` on the machine that built it.
- **A key found inside the folder proves nothing.** Anyone who can replace the folder can replace the manifest, the signature and the key together. For a real release, the tool refuses a key that sits inside the folder.
- So a good result today shows that nothing changed after the folder was signed. It does not show who built it.
- Who holds the real signing key is the owner's decision, and has not been made. Until it is, do not read a pass as saying a release came from Ensemus.

## What is in the folder

| File | What it is |
|---|---|
| `release-manifest.json` | The release name, Git commit, signing note and key ID, image IDs, third-party image references, database schema version, event, API, Node and Temporal versions, supported modes and the SBOM list |
| `release-manifest.sig` | The Ed25519 signature of the manifest's exact bytes, in base64 |
| `release-signing-public.pem` | The public key that goes with this signature |
| `sbom-web.spdx.json`, `sbom-worker.spdx.json` | One SPDX SBOM for each Ensemus image |
| `verify-release.mjs` | The tool, copied in so it travels with the release |

`build-release.mjs` writes the folder to `.local/release`. It needs Docker, so it is a build step, and an operator who was handed a folder never runs it.

**To sign with a real key,** the builder sets `ENSEMUS_RELEASE_SIGNER_COMMAND` and `ENSEMUS_RELEASE_PUBLIC_KEY_FILE`, both or neither. The first names a program that reads the bytes on standard input and prints a base64 Ed25519 signature. The private key never enters the build script. Such a manifest says `ENSEMUS-RELEASE-KEY`.

## Check a folder

You need Node 24, the version in `.nvmrc`. You also need the public key, which you received separately from the folder. With all of them on the same machine, check a real release like this:

```sh
node verify-release.mjs ./release ./trust/release-signing-public.pem
```

The first argument is the folder, and the second is the public key. Both are required. Today's releases are all test releases, so add the flag:

```sh
node verify-release.mjs ./release ./trust/release-signing-public.pem --allow-test-key
```

The copy of the tool inside the folder is only as good as the folder. Use a copy you already trust when you have one.

To check it from a container with no network at all, as the build does:

```sh
docker run --rm --network=none \
  -v "$PWD/release:/release:ro" -v "$PWD/trust:/trust:ro" \
  node:24-trixie-slim@sha256:dba4ec110a0d6a2f5c030319586a231e634325e344b80577e25f9cbf303aa6f7 \
  node /release/verify-release.mjs /release /trust/release-signing-public.pem --allow-test-key
```

That image has to be on the machine already, because with no network it cannot be pulled.

## What success looks like

The exit status is 0, and the output has this shape, with one SBOM line for each image and your own package counts:

```text
Signature: valid
SBOM web: 412 packages, digest matches
SBOM worker: 388 packages, digest matches
Signed with: THROWAWAY-TEST-KEY-NOT-FOR-DISTRIBUTION
Key ID: 0000000000000000000000000000000000000000000000000000000000000000
OK (test key, not a release)
```

The counts and the key ID above are made up for the example. The key ID is the SHA-256 of the public key, so compare it with the one you were given. A real release ends instead with `OK: this release verified with no network access.`

## What it does not check

The tool checks the signature and the SBOM hashes, and nothing else. These stay with you:

- **The images themselves.** It does not look at any image. Compare by hand: run the command below for `ensemus/web:local` and `ensemus/worker:local`, and compare each ID with `images.web.id` and `images.worker.id` in the manifest.
- **The third-party images.** The manifest lists them under `third_party_images`, each with a digest. Compare that list with the `image:` lines of the compose file you are about to use.
- **Image signatures.** The manifest has none, and no image is signed yet.
- **Whether the SBOM is complete.** A matching hash says the SBOM is the one that was signed, and says nothing about what a scanner may have missed.
- **Licenses.** See [Third-party licenses and notices](third-party-licenses.md).

```sh
docker inspect ensemus/web:local --format '{{.Id}}'
```

## When it refuses

Each of these exits with a non-zero status. A refusal means this copy should not be installed. Get a new copy by your own route, compare, and tell whoever gave it to you.

| What you did | What it prints | What it means |
|---|---|---|
| Changed even one byte of the manifest | `Signature: INVALID`, then `FAILED: signature` | The manifest is not what was signed. The tool stops there, and reads nothing else from it |
| Passed a public key that did not make this signature | `Signature: INVALID`, then `FAILED: signature` | The same words, because the tool cannot tell a wrong key from a changed file. Try the key you were given before you suspect the file |
| Changed or removed an SBOM | `SBOM web: 412 packages, digest MISMATCH`, then `FAILED: sbom:web` | The signature is good, and this SBOM is missing or is not the one it covers |
| Checked a test release with no flag | `FAILED: this is a test release, signed with a throwaway key. It is not for distribution` | Do not install it as a real release. Add `--allow-test-key` only for a rehearsal |
| Passed the flag for a release not marked as a test | `FAILED: --allow-test-key was given, but this release is not marked as a test. Run without it` | Run it again without the flag |
| Named no public key | `FAILED: no public key named.`, then what it needs | Pass the key you received separately |
| Named the key inside the folder, with no flag | `FAILED: the public key named is inside the release.` | Use your own copy of the key |
| Removed the manifest, the signature or the key | `FAILED: could not read release-manifest.json.`, or the file that is missing | Copy the folder again |
| The manifest names another key | `FAILED: signing_key_id: the manifest does not name the key given` | Do not use it. Ask whoever sent it |
| Misspelled the flag | `FAILED: unknown option ...` | Correct it. A misspelled flag is never ignored |

## How much has run

CI runs `build-release.mjs` for each pull request, and for pushes to `main` and to milestone branches. That run requires four refusals: a changed manifest, a changed SBOM, a test release with no flag, and a manifest marked as real with the flag. `docs/06-delivery/evidence/M1-report.md` records a pass of the first two on a build from that date. That is a check on a build made by the same job. It is not the check of a released binary, because no release has been published. Counsel has not reviewed any of this either.

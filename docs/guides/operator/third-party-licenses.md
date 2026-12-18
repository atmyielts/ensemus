---
title: Third-party licenses and notices
audience: operator
area: op-sovereign
tickets: [LEGAL-05]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [infrastructure/scripts/license-inventory.mjs, infrastructure/scripts/license-rules.mjs, infrastructure/scripts/check-licenses.mjs, infrastructure/licenses/components.json, infrastructure/licenses/inventory.schema.json, infrastructure/scripts/build-release.mjs, infrastructure/scripts/build-bundle.mjs, infrastructure/scripts/run-all-gates.sh, .github/workflows/ci.yml, package.json]
tests: []
---

# Third-party licenses and notices

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Ensemus includes software written by others. A tool in the repository lists each part and the license it declares, and drafts a notices file.

**Counsel has not reviewed any of it.** The tool writes `draft_not_reviewed_by_counsel` into every file it makes, and has no way to write anything else. A review is a person's work, recorded outside this tool. Do not read a list, a notices file or a passing check as legal advice.

## Make the list

Run this from a copy of the repository, at the commit you want to describe. It needs Node 24, git and the installed packages. It does not need Docker.

```sh
pnpm install --frozen-lockfile
pnpm licenses:inventory
```

It writes three files to `.local/release/licenses/`:

| File | What it is for |
|---|---|
| `license-inventory.json` | The full list, with the commit it describes |
| `license-inventory.csv` | The same list as a table |
| `THIRD-PARTY-NOTICES.draft.md` | Draft notices, with each license text that was found |

To write somewhere else, run the script itself with `--out`:

```sh
node infrastructure/scripts/license-inventory.mjs --out ./license-review
```

It deletes the last run's files first, so after a failed run no old list can look current.

**Run it on the same kind of machine your images use,** which is Linux. Some packages are built for one platform, and the list names the ones installed where the tool ran. The commit and whether you had uncommitted changes are both in the list.

## Add what is inside the images

By default the list leaves out the operating system packages inside each image, and says so. To include those of the web and worker images, build their SBOMs first. This needs Docker and the two built images, and the first run downloads the SBOM tool's own image:

```sh
node infrastructure/scripts/build-release.mjs
node infrastructure/scripts/license-inventory.mjs --sbom-dir .local/release
```

If one SBOM is missing, the run fails rather than listing half.

## What the list covers

| Section | What it holds | How it is known |
|---|---|---|
| `npm` | Every production package of the web and worker images | Read from each package. This is what the package manager resolves, so it can name more than an image keeps |
| `container_images` | The third-party images the stack uses, and the base of our own images | Typed by hand for each exact digest, from the upstream project and not from inside the image |
| `os_packages` | Operating system packages in our two images | Read from the SBOMs. Says `not_collected` without `--sbom-dir` |
| `model_weights` | None. No model files ship | Says `none_distributed` |
| `other` | Fonts and interface components copied into the product | Typed by hand |

**What it does not cover:** the operating system packages inside the third-party images, such as the proxy and the database. Optional files add images that are not in `compose.yaml`, such as the malware scanner and the off-site backup tool. Those are not listed either.

## Read the attention column

A mark in `attention` asks a person to look. It does not mean anything is wrong.

| Mark | What to look at |
|---|---|
| `no_license_declared` | The package names no license |
| `license_text_not_found` | A license is named, and its text was not found |
| `version_unknown` | The exact version is not known |
| `several_licenses_named`, `dual_or_choice_of_license` | More than one license is named. Someone has to say which applies |
| `copyleft_family` | The license may ask for something when the software is passed on |
| `source_available_not_open_source` | The source can be read, and use may be limited |
| `attribution_family` | The license asks for credit |
| `declared_by_hand_not_read_from_artifact` | Someone typed this. It was not read from the image |
| `has_reviewed_exception_in_check_licenses` | An engineer allowed it and wrote down why. Counsel still has to look |

## The two checks

```sh
pnpm check:inventory
pnpm check:licenses
```

They ask different things, and both run in CI.

- **`check:inventory`** asks whether the list is complete enough to trust. It fails if an image has no digest, if an image was added or changed with no entry, or if a section is empty when it should not be. Marks in `attention` do not fail it.
- **`check:licenses`** asks whether an engineer has looked at each type of license used by a production package. A new type fails until someone adds it on purpose.

A pass of the first ends with this line:

```text
OK: every distributed component is accounted for. That says nothing about review.
```

A pass of the second ends with `OK: no unreviewed licenses.` There, "reviewed" means an engineer looked. It does not mean counsel did.

## When it fails

Every failure exits with status 1.

| What it prints | What to do |
|---|---|
| `FAILED: the inventory cannot be trusted:` | Read the list below it. Usually an image changed, and its entry in `infrastructure/licenses/components.json` did not. Look at the license for the new digest, then update the entry |
| `Problems --check refuses:` | The same problems, from a run without `--check`. The files were written, and the exit status is 0 |
| `FAILED: pnpm licenses list failed for ...` | Packages are not installed. Run `pnpm install --frozen-lockfile` |
| `FAILED: refusing to write, a path on this machine reached: ...` | A path from your machine got into the list. Nothing was written, because these files are passed around. Report it |
| `FAILED: these licenses have not been reviewed:` | From `check:licenses`. A new license type came in. Decide on it before you ship |

## Giving notices to someone

The draft's first line says that it must not ship in a release as it stands. Have counsel review the list and the notices first.

A bundle carries notices only when its builder is given them with `--notice <file>`, and SBOMs only with `--sbom <file>`. Neither is added by itself, so check that `notices/` and `sboms/` in a bundle hold what you expect. See [Installing from an offline bundle](offline-install.md).

# Leftovers from finished work, 2026-12-19

Saved before the old working folders and branches were deleted. Nothing here is needed to build or run Ensemus:
it is early drafts whose finished versions are in pull request 10. Do not merge this branch.

- `unsaved/<folder>.patch`: edits that were never committed, against that folder's last commit (`git apply`).
- `unsaved/<folder>-new-files.tgz`: files that were never added.
- `unsaved/stash0` to `stash3.patch`: the four stashes.
- `old-commits.bundle`: commits on old branches that are not in `codex/complete-platform` under the same ID.
  Read it from a clone that has that branch: `git fetch old-commits.bundle '*:refs/old/*'`.

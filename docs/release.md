# Releasing

## Before a release

- `scripts/check.sh` passes on main.
- A pass of the [manual test plan](manual-test-plan.md), filed as an issue, with nothing open that blocks.
- The [threat model](threat-model.md) matches what the release does.

## The version

The version is a git tag (`v1.0.0` is the first). `package.json`'s version is only for npm and isn't shipped.

## Steps

1. Merge to main with `scripts/check.sh` passing.
2. Tag the release (`git tag v1.1.0`) and push the tag.
3. People install it by deploying `force-app` (README); there's no package to build.

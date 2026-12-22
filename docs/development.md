# Development

## Where the code lives

Two repositories hold the same history. `Foundry-Tabor/json-output` is private, and it is where the work happens: it has `.github/`, so the checks run on Foundry Tabor's Linux runner and Dependabot proposes updates. `Foundry-Tabor/JSONOutput` is public, at the address the write-up links, and carries that history with `.github/` removed, so there is no workflow for a fork's pull request to run on the runner. Publishing means bringing the private history across without bringing the workflows back.

## Checks

`scripts/check.sh` runs every check that applies to this repo; `scripts/check.sh NAME` runs one. The pre-push hook runs the ones that fit the files being pushed, and in the private repository CI runs the same script, one check per job.

| Check | What it runs |
|---|---|
| workflows | jactionlint and zizmor on `.github/`, and nothing where there is no `.github/workflows` |
| shell | shellcheck and shfmt on every `.sh` |
| toml | taplo |
| markdown | rumdl |
| salesforce | Prettier, ESLint, the SLDS linter (fails on errors, lists warnings) and the Jest tests, from `package.json` |

`check.sh` puts the tools pinned in `mise.toml` on PATH itself, so it runs the same from a terminal, the hook or a Git app. Run `npm ci` once after cloning (the salesforce check does it if `node_modules` is missing); its `prepare` script installs the Husky hooks.

## Debugging

- `npm run test:unit:watch` reruns the Jest tests as you edit.
- The `commerce/*` and `experience/*` modules only exist in an org; in tests each one is `jest/mocks/platformModule.js`.
- To try it for real: `sf project deploy start -d force-app -o <org>`, then add it to an LWR site page in Experience Builder ([manual test plan](manual-test-plan.md)).

## Updating tools

`mise outdated` lists newer versions of the pinned tools. Update one in its own commit: change `mise.toml`, run `mise install` and `mise lock`, then `scripts/check.sh`, and fix what the new version flags in the same commit. Dependabot proposes dependency and GitHub Actions updates in the private repository.

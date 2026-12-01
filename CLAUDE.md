# JSON Output: rules for Claude

Read this before changing anything. The [README](README.md) and `docs/` say what JSON Output is and how it works; this file says how to work on it. JSON Output is a free, MIT-licensed debugging component for LWR Experience Cloud sites, from FOUNDRY TABOR LLC.

## Product rules

- **One bundle, nothing else:** no Apex, objects, static resources or npm packages at runtime, so it deploys to any org. Dev tools in `package.json` are fine.
- **A debugging aid, never left on a live page:** it shows whatever its expression resolves to, to anyone who can see the page ([threat model](docs/threat-model.md)). Keep the README's "remove it before publishing" advice.
- **Works without Commerce** once the `commerce/*` lines in `platformApis.js` are removed; keep those imports in that one file.
- **Clean-room:** nothing from client work, and no client names, in code, tests, docs or commit messages.

## Before you call a change done

- `scripts/check.sh` passes: Prettier, ESLint, the SLDS linter, the Jest tests, and the docs and workflow checks.
- New behavior has a Jest test, and a fixed bug has a test that failed before the fix. The `commerce/*` and `experience/*` modules are stand-ins in tests (`jest/mocks/platformModule.js`).
- Deploy to a scratch or sandbox org and try it on an LWR site page when the template or metadata changes ([manual test plan](docs/manual-test-plan.md)).
- The docs that describe what you changed are updated in the same change: the README for what it does and its properties, `docs/architecture.md` for how, `docs/threat-model.md` for what it can expose, and `docs/decisions.md` for a choice someone could later question.
- Nothing is turned off to get a check passing. Silence one spot with a reason, or turn a rule off in its config and add an entry to `docs/decisions.md`.

## Code

- Names are spelled out: no one-letter variables, no abbreviations a reader has to decode.
- Every function has a doc comment that says what it's for, not a restatement of its signature.
- Values used in more than one place, or whose meaning isn't obvious, get a named constant, defined once.
- Comments say why, not what.

## Tools and git

- Node is pinned in `mise.toml`, and every npm tool at an exact version in `package-lock.json`. Updating one is its own commit, with whatever it newly flags fixed in that commit.
- Husky runs lint-staged before each commit and `scripts/check.sh` before each push.
- Work on a branch, one change per branch.
- Never merge to main, push, or open a pull request without asking Will.
- Commit messages say what changed and why, in plain words.

# Decisions

Choices someone could later question: a library picked, a lint rule turned off, a feature left out. Newest first. One entry each, with the date, what was chosen, why, and what was given up.

## 2026-12-15: Public, but the runner takes no outside work

The repository went public today, and CI runs on Foundry Tabor's own Linux machine, so every job in `.github/workflows/ci.yml` is now guarded by `github.repository_owner == 'Foundry-Tabor' && (github.event_name != 'pull_request' || github.event.pull_request.head.repo.full_name == github.repository)`. A fork's pull request runs in the base repository's context, which makes `repository_owner` `Foundry-Tabor` whoever opened it, and the checkout brings the fork's own `scripts/check.sh`: without the head-repository comparison anyone could rewrite that script, open a pull request, and run it on the runner. The event-name test keeps pushes to `main` checked, since a push has no pull request to compare and the comparison alone would be false. Dependabot's branches live in this repository, so its pull requests still run. GitHub's approval for fork pull requests (`all_external_contributors`) stays on as a second layer rather than the only one. The alternative, dropping CI from the public repositories altogether, was rejected: the checks would then run only on whichever machine happened to be pushing. Given up: a fork's pull request gets no checks at all, so an outside contribution has to be run locally or pulled onto a branch here before CI says anything about it.

## 2026-12-01: SLDS 2 styling hooks for the output box

The output box's padding, font size, background, border width and border colour are now SLDS 2 styling hooks (`--slds-g-spacing-3`, `--slds-g-font-scale-neg-1`, `--slds-g-color-surface-2`, `--slds-g-sizing-border-1`, `--slds-g-color-border-1`), so it follows the site's theme, dark mode included. Each falls back to the old fixed value, so a site without SLDS 2 looks as before. This settles the "warnings left for now" entry below. One warning stays: no hook covers the box's 32rem maximum height. Given up: on an SLDS 2 site the box takes the theme's values, which can differ slightly from the old ones.

## 2026-12-01: Salesforce's own style

JSON Output now uses the `.prettierrc` from Salesforce's sample apps (lwc-recipes, dreamhouse-lwc, apex-recipes), the standard for every Salesforce project in the template: four spaces, single quotes, no trailing commas and 80 columns, with JSON at four spaces too. YAML keeps two spaces and double quotes like every repo's CI files, and `sfdx-project.json` is left to the Salesforce CLI. This replaces the two spaces and double quotes kept in the entry below. Given up: nothing but a one-time reformat.

## 2026-12-01: Salesforce toolchain, as Kalends has it

Prettier (with the XML plugin), ESLint with Salesforce's LWC config, the SLDS linter and `sfdx-lwc-jest`, pinned in `package-lock.json`, with Node pinned in `mise.toml`. Husky runs the hooks rather than Lefthook, since Salesforce projects use Husky. The code keeps its existing style (two spaces, double quotes, Prettier's defaults) rather than taking Kalends'. The XML plugin breaks a long `<description>` tag across two lines; that's accepted, as in Kalends, rather than turning the plugin off.

## 2026-12-01: SLDS linter warnings left for now

The output box uses fixed colours and sizes, which the SLDS linter suggests replacing with SLDS 2 styling hooks (6 warnings, no errors). The check fails only on errors. Moving to the hooks is worth doing, but it changes how the box looks, so it's a change of its own.

## 2026-12-01: Started from the project template

The checks, hooks, pinned tools and docs come from `~/Code/project-template`, so the rules hold from here on instead of being added later.

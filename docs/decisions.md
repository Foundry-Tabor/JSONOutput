# Decisions

Choices someone could later question: a library picked, a lint rule turned off, a feature left out. Newest first. One entry each, with the date, what was chosen, why, and what was given up.

## 2026-12-21: ESLint stays on 9

Dependabot skips ESLint 10 and later. `@salesforce/eslint-config-lwc`, `@lwc/eslint-plugin-lwc` and the `@babel/eslint-parser` 7 they need accept nothing newer than 9, so `npm ci` refuses the install, and one refused package fails the whole grouped pull request. Drop the `ignore` in `.github/dependabot.yml` when Salesforce's config accepts 10. Given up: Dependabot won't say when that day comes.

## 2026-12-21: One public repository, with CI on GitHub's runners

CI runs on GitHub's own runners (`ubuntu-latest`), and `Foundry-Tabor/JSONOutput` is the only repository. This replaces the split below. The checks went to Foundry Tabor's own runner on 2026-12-01, when the repository was private, to save GitHub-hosted minutes. When it went public that reason ended, since GitHub's runners are free for public repositories, but the split was made to protect the runner instead of moving off it. Nothing here needs a Mac. GitHub's runners also make a fork's pull request safe to check, so contributors see results on their own work. Given up: nothing but the spare capacity of a machine that was already running.

## 2026-12-15: A private repository with CI, a public one to fork

Work moves to `Foundry-Tabor/json-output`, which is private and keeps the checks on Foundry Tabor's own Linux runner. `Foundry-Tabor/JSONOutput` stays public at the address the write-up links, with the same history and the `v1.0.0` tag and release, minus `.github/`: no workflows and no Dependabot config. The reason is that a public repository whose CI runs on a self-hosted runner hands strangers a way onto that machine: a fork's pull request runs in the base repository's context and checks out the fork's own `scripts/check.sh`, which the jobs run. Guarding the five jobs with a condition on the pull request's head repository was written and tested first, and dropped in favour of this, which needs no condition to be right: with no workflow in the base branch there is nothing for a fork's pull request to run. Anyone cloning or forking the public repository still gets `scripts/check.sh`, the hooks and the pinned tools, so the same checks run on their own machine. Given up: two repositories to keep in step, the public one being the private one's history plus a commit that removes `.github/`.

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

# Manual test plan

What to try by hand before a release: the things automated tests can't see, such as how it looks in Builder and on a real site. Each pass gets a GitHub issue with this list as checkboxes, so results are kept.

## Before you start

- A sandbox or scratch org with an LWR Experience Cloud site. A B2B or D2C Commerce store for the `commerce/*` checks.
- Deploy: `sf project deploy start -d force-app -o <org>`.

## The main flows

- [ ] In Experience Builder, **JSON Output** is under Custom Components and shows its "Data debugger" placeholder on the canvas.
- [ ] With **Nested Expression** set to `{!Item}` (or `{!Product.Details}` on a product page), the console shows the label in the chosen colour and the value, in preview and on the published page.
- [ ] **Show output in page** prints the value as indented JSON in a box that scrolls when long.
- [ ] An expression that doesn't resolve shows `undefined` instead of nothing.
- [ ] **Log platform APIs** lists the 18 modules once on load in a Commerce store. On a non-Commerce site, with the `commerce/*` lines removed, it deploys and lists the 5 `experience/*` modules.
- [ ] Removed from the page before publishing, nothing is left on the live site.

## Reporting

File what you find as a GitHub issue on Foundry-Tabor/JSONOutput, with the org type, site template and browser.

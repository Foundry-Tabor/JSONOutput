# JSON Output

A Lightning Web Component for LWR Experience Cloud sites that shows what an Experience Builder expression resolves to on a page, such as `{!Product.Details}`, `{!CartSummary}` or `{!Item}`. It logs the value to the browser console and can also print it on the page. Optionally, it lists everything the `commerce/*` and `experience/*` platform modules export.

It's a single bundle with no Apex, objects or other dependencies, so it can be deployed to any org.

## Install

```bash
sf project deploy start -d force-app -o <your-org-alias>
```

## Use

1. In Experience Builder, drag **JSON Output** (under Custom Components) onto a page.
2. Set **Nested Expression** to the expression to inspect.
3. Preview the page and open the browser console, or tick **Show output in page**.

| Property | Purpose |
|---|---|
| Nested Expression | Builder expression to inspect (default `{!Item}`). |
| Console Log Label | Prefix for the console line. |
| Label Color | Colour of that prefix. |
| Show output in page | Also render the value as formatted JSON. |
| Log platform APIs | Log the exports of 18 `commerce/*` and `experience/*` modules on load. Off by default. |

Remove it from pages before publishing. It's a debugging aid.

## Requirements

- An LWR Experience Cloud site.
- Bundle API version 66 or later.
- B2B or D2C Commerce on LWR, for the `commerce/*` modules. On a non-Commerce LWR site, delete the `commerce/*` imports and entries in [platformApis.js](force-app/main/default/lwc/jsonOutput/platformApis.js).

## Files

```text
force-app/main/default/lwc/jsonOutput/
  jsonOutput.js           component: logging and page output
  jsonOutput.html         Builder placeholder and output
  jsonOutput.css          output box styling
  jsonOutput.js-meta.xml  Builder properties and targets
  isBuilder.js            Builder / preview detection
  platformApis.js         platform modules listed by "Log platform APIs"
  jsonOutput.svg          Builder icon
```

## Development

The checks, tests and tools are in [docs/development.md](docs/development.md); [CLAUDE.md](CLAUDE.md) has the working rules. After cloning: `mise install`, then `npm ci`, then `scripts/check.sh`.

## License

[MIT](LICENSE), © 2026 FOUNDRY TABOR LLC.

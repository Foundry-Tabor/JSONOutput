# Architecture

How JSON Output is put together. Update it in the same change as the code it describes.

## Components

One Lightning Web Component bundle, `force-app/main/default/lwc/jsonOutput/`:

| File | What it does |
|---|---|
| `jsonOutput.js` | The component. Logs the bound value to the console with a coloured label, and returns it as text for the page when **Show output in page** is on. |
| `jsonOutput.html` | A placeholder in Builder and preview; otherwise the value, in a scrolling box when printed. |
| `jsonOutput.css` | The output box. |
| `jsonOutput.js-meta.xml` | The Builder properties, exposed on LWR site pages (`lightningCommunity__Page` and `lightningCommunity__Default`). |
| `isBuilder.js` | Tells Builder, site preview and the local dev server apart from a published site, by the page address. |
| `platformApis.js` | Imports the 18 `commerce/*` and `experience/*` platform modules that **Log platform APIs** lists. |
| `jsonOutput.svg` | The Builder icon. |

## How data flows

1. Builder resolves the **Nested Expression** (such as `{!Item}`) and sets it on the component's `data` property.
2. Each render reads `output`, which logs `data` under the label and returns the text for the page: a string as it is, anything else as indented JSON, with circular references marked `[Circular]` and values JSON can't show (`undefined`, functions) kept visible with `String()`.
3. When **Log platform APIs** is on, `connectedCallback` logs each platform module's exports once.

Nothing is stored or sent anywhere: the value only goes to the browser console and the page.

## Known limits

- It logs on every render, so a page that re-renders often logs the value each time. That's how you see a value change.
- Builder detection is by address patterns, which Salesforce could change.
- The `commerce/*` imports fail to resolve on a site without B2B or D2C Commerce; remove them there (README).

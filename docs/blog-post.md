# Seeing What Your LWR Site Sees: A Data Debugger Component for Experience Builder

*By Will Simmons*

Every Salesforce developer who has built custom components for an LWR Experience Cloud site, and especially a B2B or D2C Commerce storefront, has run into the same wall. You open Experience Builder, drop your component onto a page, and wire one of its properties to an expression like `{!Product.Details}` or `{!CartSummary}`. Then you wait to see whether the right thing shows up.

When it doesn't, you have very few ways to find out why. You can't set a breakpoint on Builder's expression engine. The data shapes behind expressions are only partly documented. And the `commerce/*` JavaScript modules your components import come with documentation that covers maybe half of what's actually exported.

This post walks through a small Lightning Web Component we built to deal with that. It's called **JSON Output**, and it does one job: it shows you, in the browser console or right on the page, exactly what a Builder expression resolves to on a given page. It can also list everything the platform's commerce and experience modules export.

It's about sixty lines of JavaScript. It has saved us hours.

---

## The problem: expressions are a black box

LWR sites let you bind component properties to **expressions**. The site resolves them at runtime from whatever context the page has. A few real ones from a production B2B storefront:

```text
{!recordId}
{!Route.recordId}
{!CartSummary}
{!Product.Details}
{!User.Commerce.EffectiveAccount}
{!User.Commerce.BuyerGroups}
{!User.Record.AccountId}
{!Search.Results.cardCollection}
{!Site.basePath}
```

That's powerful. A component that shows a product's details doesn't need its own Apex call; the product detail page already loaded the product, and `{!Product.Details}` hands it over. But there are three practical problems:

1. **You don't know the shape.** What does `{!Product.Details}` contain? Is the name at `.fields.Name` or `.name`? Are prices included? Are custom fields there, and under which key?
2. **Availability depends on the page.** `{!Product.Details}` exists on the product detail page and nowhere else. `{!CartSummary}` exists in cart and checkout contexts. Inside a grid or list template, `{!Item}` is the current row. Put a component on the wrong page and you get `undefined` with no error message.
3. **Builder doesn't help.** The property panel takes the expression as a string and gives no hint whether it resolved, or to what.

The usual workaround is to add a `console.log` to the component you're building, deploy, refresh, look, change the binding, deploy again, and repeat. Each round trip is a deploy plus a cache-busting refresh. And it pollutes the component you actually care about with debugging code you'll have to remember to remove.

## Who would want to build this?

- **Developers building custom LWR or Commerce components.** This is the main audience. Before you write a component that consumes `{!Product.Details}`, you want to see what's in it.
- **Architects and tech leads mapping a site.** When you inherit a storefront and need to know what data each page exposes, dropping the debugger onto each page template is faster than reading platform docs.
- **Admins and site builders troubleshooting configuration.** If a component suddenly shows nothing, the debugger tells you in seconds whether the expression is resolving at all. That separates "the data isn't there" (a configuration or permissions problem) from "the component is broken" (a code problem).
- **QA and support.** Logging the effective account and buyer groups (`{!User.Commerce.EffectiveAccount}`, `{!User.Commerce.BuyerGroups}`) on a page is a quick way to confirm which entitlements a test user actually has.

## What it does

JSON Output has two modes.

### Mode 1: inspect an expression

You drop the component onto a page in Experience Builder and fill in up to four properties:

| Property | What it's for |
|---|---|
| **Nested Expression** | The Builder expression to inspect, such as `{!Product.Details}`. |
| **Console Log Label** | A prefix for the console line, so you can tell several debuggers apart. |
| **Label Color** | The colour of that prefix in the console. |
| **Show output in page** | Also render the value, as formatted JSON, directly on the page. |

Builder resolves the expression and passes the result into the component's `data` property. The component logs it with a coloured label. If you've ticked **Show output in page**, it also prints it in a scrollable box.

### Mode 2: list the platform APIs

With **Log platform APIs** ticked, the component logs the full set of exports from eighteen platform modules on load: `commerce/cartApi`, `commerce/productApi`, `commerce/checkoutApi`, `experience/clientApi` and the rest. Expand any of them in the console and you see every exported function and wire adapter. That's the quickest way to answer questions like "is there a wire adapter for cart items?" (there is: `CartItemsAdapter`) without hunting through release notes.

## How it works

The whole component is short enough to read in one sitting. Here are the important parts.

### The configuration

The `js-meta.xml` exposes the component to LWR sites and declares the properties Builder shows in its panel:

```xml
<LightningComponentBundle xmlns="http://soap.sforce.com/2006/04/metadata">
  <apiVersion>66.0</apiVersion>
  <isExposed>true</isExposed>
  <masterLabel>JSON Output</masterLabel>
  <targets>
    <target>lightningCommunity__Page</target>
    <target>lightningCommunity__Default</target>
  </targets>
  <targetConfigs>
    <targetConfig targets="lightningCommunity__Default">
      <property name="consoleLabel" type="String" label="Console Log Label" default="JSON Output"/>
      <property name="labelColor" type="Color" label="Label Color"/>
      <property name="data" type="String" label="Nested Expression" default="{!Item}"/>
      <property name="printToPage" type="Boolean" label="Show output in page"/>
      <property name="logPlatformApis" type="Boolean" label="Log platform APIs" default="false"/>
    </targetConfig>
  </targetConfigs>
</LightningComponentBundle>
```

Two details matter here.

**The `data` property is declared as `String`, but it isn't really a string.** In Builder it's where you type an expression. At runtime the site resolves that expression and passes in whatever comes back, which is often an object. Declaring it as `String` is what gives you a text box in the property panel to type the expression into.

**The default is `{!Item}`.** That's the expression for "the current row" inside a repeating template, such as a product grid card or a list item. It's the most common place you'll want to look, so it's the default.

**The API version has to be 66 or later.** Some of the `commerce/*` modules, `commerce/breadcrumbsApi` among them, refuse to compile in a bundle with an older API version. Deploying at 62 fails with:

```text
The API version of this bundle must be set to '66' or later to use component 'markup://commerce:breadcrumbsApi'
```

### Logging on every render

The core of the component is a getter:

```js
get output() {
  console.log("%c " + this.consoleLabel, this.labelStyle, this.data);
  return this.printToPage ? stringify(this.data) : "";
}
```

The template references `{output}`, so LWC calls this getter on every render. That's deliberate. Expression values in LWR sites change while you're on the page: the cart updates, search results load, the effective account switches. Each time the site pushes a new value into `data`, the component re-renders and logs again. So you see the sequence of values, not just the first one. That's often how you find out that a value starts as `undefined` and fills in a moment later, which is a common cause of components that "sometimes" render empty.

The `%c` in the log message is the browser console's styling directive. The next argument is a CSS string, so the label shows up in the colour you picked in Builder:

```js
get labelStyle() {
  return "color: " + (this.labelColor || "inherit");
}
```

When you have three debuggers on one page (say one for the product, one for the cart and one for the user), colour-coding them makes the console readable.

One more thing about the log call: `this.data` is passed as a separate argument, not concatenated into the string. That way the console shows a live, expandable object you can click through, not `[object Object]`.

### Printing to the page

Logging is enough for developers, but sometimes you want the value on screen. Maybe you're screen-sharing with someone who doesn't have devtools open, or debugging on a phone. The template handles that:

```html
<template>
  <template lwc:if={isBuilderPreview}>
    <div class="slds-m-around_medium slds-text-align_center">
      <div class="slds-text-title_bold">JSON Output</div>
      <div class="slds-text-body_small">Data debugger</div>
    </div>
  </template>
  <template lwc:if={printToPage}>
    <pre class="output">{output}</pre>
  </template>
  <template lwc:else>{output}</template>
</template>
```

When **Show output in page** is off, the template still references `{output}`, so the getter still runs and logs, but it returns an empty string and nothing shows. When it's on, the value goes in a `<pre>` block.

Getting from "an object" to "readable text" needs a bit more care than `JSON.stringify(value)`. Platform objects sometimes contain circular references, and a plain `JSON.stringify` throws on those. So the component uses a replacer that tracks what it has already seen:

```js
function stringify(value) {
  if (typeof value === "string") {
    return value;
  }
  const seen = new WeakSet();
  try {
    return JSON.stringify(
      value,
      (key, val) => {
        if (typeof val === "object" && val !== null) {
          if (seen.has(val)) {
            return "[Circular]";
          }
          seen.add(val);
        }
        return val;
      },
      2
    );
  } catch {
    return String(value);
  }
}
```

The `2` gives two-space indentation. The `try` covers anything else `JSON.stringify` can't handle, such as `BigInt`.

### Knowing when you're in Builder

Inside Experience Builder an empty component is invisible and impossible to click, so you couldn't select it to change its properties. The component therefore shows a small placeholder when it detects it's running in Builder or a preview:

```js
export const isBuilder = () => {
  const url = document.URL;
  return (
    url.indexOf("sitepreview") > 0 ||
    url.indexOf("livepreview") > 0 ||
    url.indexOf("live-preview") > 0 ||
    url.indexOf("live.") > 0 ||
    url.indexOf(".builder.") > 0 ||
    url.indexOf(".ldpServerUrl") > 0 // Local Dev Server
  );
};
```

Checking the URL is blunt, but it's reliable across Builder, preview and the local dev server. The platform does offer `isPreviewMode` from `experience/clientApi`, which you could use instead. The URL check has the advantage of having no dependencies.

### Listing the platform modules

The second mode imports every module it knows about and logs each one:

```js
import * as cartApi from "commerce/cartApi";
import * as productApi from "commerce/productApi";
import * as checkoutApi from "commerce/checkoutApi";
// ...fifteen more

export const platformApis = {
  cartApi,
  productApi,
  checkoutApi
  // ...
};
```

```js
connectedCallback() {
  if (!this.logPlatformApis) {
    return;
  }
  Object.entries(platformApis).forEach(([name, module]) => {
    console.log("%c " + name + ":", this.labelStyle, module);
  });
}
```

`import * as` gives you the module namespace object, meaning everything the module exports. Expand `cartApi` in the console and you see the functions and adapters it offers. In our storefront, that's how we found most of what we use:

```js
import { CartItemsAdapter, CartStatusAdapter } from "commerce/cartApi";
import { refreshCartSummary } from "commerce/cartApi";
import { ProductPricingCollectionAdapter } from "commerce/productApi";
import { createCartClearAction, dispatchAction } from "commerce/actionApi";
import { effectiveAccount } from "commerce/effectiveAccountApi";
import { AppContextAdapter } from "commerce/contextApi";
```

## Where you'd use it

Some situations where we've reached for it:

**Before writing a component.** You're about to build a custom product detail panel. Drop JSON Output onto the product detail page, set the expression to `{!Product.Details}`, tick **Show output in page**, and preview. Now you know exactly which fields are there and what they're called, before you write a line of the real component.

**Inside a repeating template.** Product grids, search results and order lists render a template once per row. Put JSON Output in the template with `{!Item}` and you get one log line per row, labelled and coloured. That's useful for spotting the row whose data is different, such as the product with no price or the order with no line items.

**Checking entitlements.** Put two debuggers on a page, one bound to `{!User.Commerce.EffectiveAccount}` and one to `{!User.Commerce.BuyerGroups}`, in different colours. Log in as a test buyer and you can see which account they're shopping as and which buyer groups apply. That makes "why can't this user see this product?" a much shorter conversation.

**Watching values change.** Bind to `{!CartSummary}` on the cart page and change a quantity. Because the getter runs on every render, you get a new log line each time the summary updates. That shows you when totals actually update, and whether an intermediate state is being rendered.

**Exploring an unfamiliar org.** On a site you didn't build, tick **Log platform APIs** on one page and look through what's available in that org's release.

## Why it's useful

The value comes down to a few things:

- **It moves debugging out of your real components.** You never add a `console.log` to production code to find out what an expression contains.
- **It needs no deploy to change what you're inspecting.** Changing the expression is a Builder property edit and a preview refresh, not a code change.
- **It answers the question admins can't answer with code.** Anyone who can edit the site in Builder can use it.
- **It documents the platform as it actually behaves**, in your org and your release, rather than as the documentation describes it.

## Don't leave it on the live site

This is the part we learned the hard way. When we audited our own storefront recently, we found this component on the **Home** and **Checkout** pages of the live site. Neither copy had an expression set. Both had been dropped in during development and forgotten, and the original version logged all eighteen platform modules unconditionally. So every shopper who opened their browser's developer tools on our home page saw a wall of commerce API objects, and every page load imported modules it didn't need.

The portable version in this repo changes three things as a result:

1. **API logging is opt-in.** The `logPlatformApis` property defaults to off, so a forgotten copy logs one line instead of eighteen.
2. **The Builder check is built in**, rather than imported from a shared utility module. The component works on its own in any org.
3. **Page output is formatted**, as indented JSON in a scrollable box, instead of rendering an object as `[object Object]`.

Even so, treat it like any other debugging aid: drop it on a page, find what you need, and remove it before publishing. If you'd like it to be safe to leave on pages, a small change to stop it logging outside Builder and preview would do that:

```js
get output() {
  if (!this.isBuilderPreview) {
    return "";
  }
  console.log("%c " + this.consoleLabel, this.labelStyle, this.data);
  return this.printToPage ? stringify(this.data) : "";
}
```

We haven't made that the default because it's sometimes useful to debug on the published site, for example when an issue only happens for a real buyer session. But it's a reasonable choice if you'd rather have the guarantee.

## Installing it in your org

The component lives in its own repository so that it can move between orgs. It has no Apex, no custom objects and no dependencies on other components.

```bash
git clone <this repo>
cd JSONOutput
sf project deploy start -d force-app -o <your-org-alias>
```

Then, in Experience Builder:

1. Open the page you want to inspect.
2. Find **JSON Output** under Custom Components and drag it onto the page.
3. Set **Nested Expression** to the expression you want to see, such as `{!Product.Details}`.
4. Preview the page and open the browser console, or tick **Show output in page**.

### Requirements

- **An LWR Experience Cloud site.** The component targets `lightningCommunity__Page` and `lightningCommunity__Default`.
- **API version 66 or later** for the bundle.
- **B2B or D2C Commerce on LWR**, for the `commerce/*` modules. On a plain LWR site without Commerce, open `platformApis.js` and delete the `commerce/*` imports and their entries. The rest of the component doesn't depend on them.

## Where to take it next

A few ideas we haven't built yet:

- **A copy-to-clipboard button** on the page output, for pasting a payload into a ticket.
- **A path filter**, so you can bind to `{!Product.Details}` but only show `.prices`.
- **Diffing between renders**, logging only what changed since the last value. That would make watching `{!CartSummary}` far less noisy.

The component is small on purpose. The point is to answer "what does this page actually know?" as quickly as possible, and then get out of the way.

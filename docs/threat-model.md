# Threat model

Revisit this whenever the component starts reading a new kind of input, storing data, or talking to a service.

## What's at stake

The component holds nothing itself. What's at stake is whatever its expression resolves to on the page: product, cart, account or order details that the viewing user can already reach through the site, now also in the browser console and, with **Show output in page**, on screen.

## Who might attack

- A site visitor, signed in or a guest, who reads the console or the page.
- An admin or builder who sets an expression that reaches more data than they meant to show.
- Anyone at all, since the component's repository is public: forking it and opening a pull request costs nothing.

## Threats and what stops them

### Data left visible on a published page

If the component stays on a live page, every visitor sees the bound value in the console, and on the page if printing is on. What stops it: it's documented as a debugging aid to remove before publishing (README), it shows a placeholder in Builder so it's easy to spot, and the manual test plan checks it's gone from the live site. It can't show data the visitor's own access doesn't already allow, since Builder resolves the expression as that user.

### Script injection through the printed value

The printed value is set as text in a `<pre>`, never as HTML, so markup in data shows as text. LWC's template rendering escapes it.

### Very large or circular values

Circular references print as `[Circular]` instead of failing. A very large value prints in a box with a fixed maximum height that scrolls.

### Someone else's code on the self-hosted runner

The checks run on Foundry Tabor's own Linux machine. A fork's pull request runs in the base repository's context and checks out the fork's version of `scripts/check.sh`, a tracked file the fork is free to rewrite and the jobs then run, so a public repository carrying these workflows would let anyone run code on that machine. What stops it: the workflows live only in the private repository, which nobody outside Foundry Tabor can fork, and the public repository has no `.github/` at all, so a fork's pull request has nothing to run. GitHub also holds fork pull requests from every external contributor (`all_external_contributors`) for approval, which guards nothing once the workflows are gone but costs nothing to leave on.

## What's left

- Nothing stops someone from publishing a page with the component on it. A future version could refuse to render outside Builder and preview unless a setting allows it.
- Builder detection relies on address patterns Salesforce may change; if they change, the placeholder may show on live pages or output may show in Builder. Neither exposes more data than the page already has.

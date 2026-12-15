# Reflections

---

## Answers to Reflection Questions

### The starter code

1. Trace what happens from the moment the server sends a `price-update` message until the new price, its percentage change, and its history are shown in a `<stock-info>`. Name each function and component involved, and say where information is passed by an *event* and where it is passed by a *property*. Be sure to explain how `<stock-info>` works out its previous price and history.


 When the server sends a `price-update` SSE message from `broadcastPriceUpdates()`, the `EventSource` listener inside `toggleUpdates()` in `static/index.html` receives it, parses `sse.data`, and dispatches a `stock-update` `CustomEvent` on `document` for each stock object (passing data via an **event**). `<stock-dashboard>` catches this event in `onStockUpdate()` and creates a new `this.prices` object using spread syntax (`{ ...this.prices, [stock]: value }`) so Lit detects the reference change and re-renders. In `<stock-dashboard>`'s `render()`, it passes the updated price down to each `<stock-info>` by setting its `.currentValue` **property**. Right before `<stock-info>` renders, Lit runs `willUpdate(changedProperties)`, which grabs `oldValue` from `changedProperties.get('currentValue')`, sets `this.previousValue = oldValue` (or `this.currentValue` on the very first load), and pushes `oldValue` into `this.history` (shifting off the oldest value if it reaches `maxHistory`). Finally, `<stock-info>`'s `render()` calculates the percentage change from `currentValue` and `previousValue` and renders the updated price, percentage, and reversed `history` list.


### Validation with Zod

2. Your `refreshRateSchema` is used by both the browser and the server. What are the benefits of defining the validation rules once and sharing them? Since the browser now uses *exactly* the same rules as the server, why does the server still need to validate the data?


Defining `refreshRateSchema` once in `static/schemas.js` gives a single source of truth, which avoids duplicating validation logic and prevents the frontend and backend rules or error messages from drifting out of sync. Even though the browser validates the input first, the server still has to validate `req.body` because anyone can bypass client-side JavaScript using browser DevTools, `curl`, or Postman to send bad or malicious payloads directly to `PUT /refreshRate`.



### The watch list

3. Why does `<stock-info>` dispatch a `star-toggle` event instead of setting `this.starred` itself? Describe a specific problem that could happen if each `<stock-info>` managed its own `starred` value.


`<stock-info>` dispatches a `star-toggle` event instead of mutating `this.starred` itself so that `<stock-dashboard>` remains the single source of truth for which stocks are starred. If each `<stock-info>` managed its own `starred` state locally, the two copies of a starred stock—one in `<watch-list>` and one in the "All Stocks" grid—would get out of sync. For example, unstarring a stock inside `<watch-list>` wouldn't remove it from the watch list or unfill the star in the main grid below.


4.  Explain in detail what happens from the moment the user clicks the empty star on a stock in the "All Stocks" grid until that stock appears in the watch list with a filled star in both places. Name each component involved, and identify which steps are "props down" and which are "events up".


First, clicking the `☆` button in `<stock-info>` calls `onStarClick()`, which dispatches a `star-toggle` `CustomEvent` (`bubbles: true, composed: true`) with `{ symbol, starred: true }` (**events up**). The event bubbles out of `<stock-info>`'s shadow DOM up to `<stock-dashboard>`'s wrapper `<div>`, triggering `onStarToggle(e)`. `<stock-dashboard>` immutably updates its state via `this.watchList = [...this.watchList, symbol]`, causing Lit to re-render `<stock-dashboard>`. During `render()`, `<stock-dashboard>` passes the updated `watchList` down to `<watch-list>` via its `.symbols` property and passes `.starred=${this.watchList.includes(s.symbol)}` (`true`) down to the matching `<stock-info>` in the "All Stocks" grid (**props down**). Finally, `<watch-list>` renders a new `<stock-info>` with `.starred=${true}` (**props down**), so the stock appears in the watch list with a filled `★` in both places.



---

## Learnings

## Learnings
- Learned how to share a single Zod schema between Node.js and the browser using an `<script type="importmap">`.
- Got a much better feel for Lit's unidirectional data flow ("props down, events up") and why immutable state updates (`...` and `.filter()`) are required for Lit to trigger re-renders.

## Frustrations
- Remembering to include `bubbles: true` and `composed: true` on `CustomEvent` so the event could actually escape `<stock-info>`'s shadow DOM and reach `<stock-dashboard>`.

## Observations
- Using Lit's `repeat()` directive keyed by `symbol` keeps each `<stock-info>`'s internal `history` array intact even when another stock is removed from the middle of the watch list.


---

# AI Statement


https://copilot.cloud.microsoft/agents/educationlearnagent/conversation/fe067faf-cf32-48f9-832f-fc37d683f9d4?lhredirected=1&fromcode=cmm5vstpudj&es=AutoSignIn

- I did not use any AI

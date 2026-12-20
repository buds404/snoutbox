# Snoutbox

A storefront for a concept direct-to-consumer brand: a monthly box of everyday pet care
(waste bags, shampoo refills, dental chews, litter) packed in a compostable box.

Built on **Shopify Hydrogen** with **React Router 7** and **TypeScript**. It runs on a bundled
sample catalog out of the box and switches to a real store's Storefront API with one setting.

> Snoutbox is fictional. The brand, products and prices are samples made for a portfolio.

## What's in it

- **One box for any pet.** Mix dog and cat products in the same box. Three ready-made boxes are
  optional starting points: add one as it is, or customise it.
- **Pack sizes.** Every product has sizes (60, 120 or 180 bags, for example), each its own Shopify
  variant with its own price.
- **Box builder (`/build`).** Choose items, sizes, counts (1 to 3 of each) and a delivery interval.
  The price updates live, and choices are kept in the URL so a refresh or shared link restores them.
  On phones a fixed bar keeps price and button in view.
- **Products page (`/products`).** Everything in the range, filtered by pet, with sizes and prices.
- **Editable cart.** Change a product's size or count, or the delivery interval, right in the cart,
  or reopen a box in the builder. Every change is re-validated and re-priced on the server.
- **Subscriptions modeled on Shopify selling plans.** Each delivery interval is a `SellingPlan`
  with a percentage price adjustment, and every cart line carries its `sellingPlanId`.
- **Cart with server-side validation.** The builder is a plain HTML form that posts to a
  React Router action, so it works before JavaScript loads. The server re-reads every field,
  checks it against the catalog and prices the box itself. Prices from the browser are never used.
- **Two data sources behind one interface.**
  - `local`: bundled catalog, cart stored in the signed, `HttpOnly` session cookie.
  - `shopify`: products tagged `snoutbox` and their selling plan group from the Storefront API,
    cart through Hydrogen's cart handler, checkout through Shopify.

## Project layout

```
app/
  lib/
    box.ts               Box rules shared by client and server: parse, validate, price
    catalog/             Catalog types, local sample data, Storefront API adapter
    cart/                Cart service: session-cookie cart and Shopify cart adapter
    context.ts           Hydrogen context per request
  components/            Builder, product tile, header and footer
  routes/
    _index.tsx           Home page
    build.tsx            Box builder (also edits a box from the cart)
    products.tsx         Products page
    cart.tsx             Cart page and its add, edit, replace and remove actions
tests/                   Vitest unit tests for pricing, validation and the cart
```

## Run it

Needs Node 22 or 24.

```sh
npm install
cp .env.example .env    # then set SESSION_SECRET, e.g. openssl rand -hex 32
npm run dev             # http://localhost:3000
```

Checks:

```sh
npm test                # unit tests
npm run typecheck
npm run lint
npm run build
```

## Connect a Shopify store

1. In the store, create the products and tag them `snoutbox`. Add three product metafields:
   `snoutbox.pet` (`dog` or `cat`), `snoutbox.art` (one of `bags`, `pouch`, `chews`, `balm`,
   `litter`, `liners`, `treats`, `foam`) and `snoutbox.refill` (`true` for refill items).
   Give each pack size its own variant, titled the way customers read it (`60 bags`, `120 bags`).
   A new box starts with the cheapest one in stock.
2. Install a subscriptions app and add every product to one selling plan group with plans
   whose first option is the interval in weeks (`4`, `6` or `8`).
3. Link the storefront with `npx shopify hydrogen link` and set
   `SNOUTBOX_CATALOG_SOURCE="shopify"`. Checkout turns on automatically.

Deploy to Oxygen with `npx shopify hydrogen deploy`.

## Security notes

- Strict Content Security Policy with per-request nonces (Hydrogen's `createContentSecurityPolicy`).
  No inline styles or `data:` images are needed.
- Session cookie is signed, `HttpOnly`, `SameSite=Lax`, and `Secure` in production. The app refuses
  to start with a `SESSION_SECRET` shorter than 32 characters.
- Cart actions reject cross-origin posts (React Router's own check plus an `Origin` check),
  validate every field against the catalog, and cap a cart at three boxes.
- `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and `Permissions-Policy`
  headers on every response.

## Credits

Type is [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk) under the SIL Open
Font License (`app/assets/fonts/OFL-schibsted-grotesk.txt`). Pet photographs are CC0 stand-ins from
Wikimedia Commons (originally on Unsplash); `app/lib/photos.ts` lists each one with its source.
Product images are concept renders made in Figma for this portfolio piece, not real packshots.

## Deploy to Netlify (free, public)

The storefront runs on Netlify's free plan as an edge function, with the bundled sample catalog.
`netlify.toml` and `netlify/edge-functions/storefront.js` hold the whole setup.

1. In Netlify, choose **Add new site → Import an existing project → GitHub**, and pick this repository.
2. Keep the build settings that `netlify.toml` fills in.
3. Under **Environment variables**, add `SESSION_SECRET` with a random value of at least 32 characters (`openssl rand -hex 32`).
4. Deploy. Checkout stays off until a Shopify store is connected.

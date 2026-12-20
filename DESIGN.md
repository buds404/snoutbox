# Snoutbox design

The products lead. Each item sits on the same warm grey studio tile with its name, price and one
line on why it's good, so the page reads like a shelf, not a pitch. Everything else stays quiet.

## Colour

| Token | Value | Use |
|---|---|---|
| `--ink` | `#161616` | Text, selected options |
| `--sand` | `#f5f2ed` | Announcement bar, step cards, summary, footer |
| `--sage` | `#e2e9df` | Hero panel |
| `--tile` | `#dfdbd8` | Product tile background |
| `--green` | `#1f5c45` | Primary buttons, stepper, cart count, savings |

## Type

Schibsted Grotesk at 400, 500 and 700. Headings are 700 with slight negative tracking; body is 400.
Buttons are pills.

## Images

- **Products:** concept renders made in Figma for this portfolio piece (`app/lib/products.ts`).
  Replace them with real packshots on the same grey before launch.
- **Pets:** CC0 photographs from Wikimedia Commons, credited in `app/lib/photos.ts` and the footer.

## Flow

1. Home: a split hero (Build your box, See the products), two pet doors, a product row per pet,
   three steps, three optional ready-made boxes and a short FAQ.
2. `/products` lists everything, filtered by All, Dog or Cat. Each card has its pack sizes and
   "Start a box with this".
3. `/build` makes one box from any mix of products. It starts empty, or from a ready-made box.
   Each item has a pack size and a 1 to 3 count. On desktop the summary sits beside it; on phones a
   fixed bar keeps the price and button in reach.
4. The cart edits each box in place: pack size, count, delivery interval, or "Edit box" to reopen it
   in the builder. Removing the last item removes the box.

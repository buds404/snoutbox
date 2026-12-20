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

1. Home: a split hero with two buttons (dog box, cat box), two pet doors, a product row per pet,
   three steps, three ready-made boxes and a short FAQ.
2. A ready-made box goes straight to the cart, or "Customise" opens it on `/build`.
3. `/build` asks pet, size, what goes in (our pick or an empty box, each item 1 to 3) and how often.
   On desktop the summary sits beside it; on phones a fixed bar keeps the price and button in reach.
4. The cart lists each box with its lines, saving and total.

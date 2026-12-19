# Snoutbox design

Photographs carry the page. Type stays black on white, and one green marks every action, so the
pets and the price are what you notice.

## Colour

| Token | Value | Use |
|---|---|---|
| `--ink` | `#111111` | Text, selected options, footer |
| `--paper` | `#ffffff` | Page |
| `--soft` | `#f4f3ef` | The builder band |
| `--line` | `#e2e1dc` | Borders and rules |
| `--green` | `#17804a` | Buttons, ticks, the selected pet, savings |
| `--muted` | `#5b5b57` | Secondary text |

## Type

Schibsted Grotesk at 400, 500, 700 and 800. Headlines are 800 with tight tracking; body is 400 at
17px with a 1.55 line height.

## Photographs

Real dogs and cats in daylight. The hero shows a dog and a cat together because the store serves
both. Every photograph is CC0 and listed in `app/lib/photos.ts`; replace them with the brand's own
shoot when there is one.

## Flow

1. The hero offers a dog box and a cat box.
2. "What can go in" lists every item with its price, per pet.
3. The builder asks three questions in order (who it's for, what goes in, how often) while the
   summary beside it keeps the price and Add to cart in view.
4. The cart lists each box with its lines, saving and total.

# Design

The Snoutbox storefront is a pet show ring. Every pet wins a rosette, and the box is the prize.
The rosette is also the box summary: its centre shows the live price and its tails show the box
and the delivery interval. Works the same for dog and cat boxes (cat rosettes are green and gold).

## Colour

Committed strategy: royal rosette blue carries the hero, builder and final step; satin red, gold
and turf green carry single bands; white catalogue sheets carry lists.

| Token | Value | Use |
|---|---|---|
| `--blue` | `#1d3a9e` | Page drench: header, hero, builder, final step |
| `--blue-ink` | `#0d1c52` | Footer |
| `--red` | `#d6262f` | Selected ribbon tags, ticks, "What we don't send" band, dog rosette middle ring |
| `--gold` | `#f3b62b` | Primary ribbon button, rosette centre, header rule, focus ring on blue |
| `--turf` | `#1e7a45` | Hero turf strip, refill band, cat rosette outer ring |
| `--sheet` | `#ffffff` | Catalogue sheets and white sections |
| `--ink` | `#111a3a` | Text on light, rules |
| `--muted` | `#47506e` | Secondary text on white (7.6:1) |
| `--on-blue-muted` | `#c9d4ff` | Secondary text on blue (8.3:1) |
| `--kraft*` | `#c99a5e` / `#e0b880` / `#9c7039` | The box itself |

## Type

- **Alfa Slab One** (display, 400 only): headlines, legends, prices, ribbon buttons, rosette text.
  Reads like show-printed ribbon type. Sentence case, tracking -0.01em, line-height 1.02.
- **Familjen Grotesk** (reading, 400 to 700): body, item names, controls. 17px base, 1.55.

Both self-hosted from `app/assets/fonts/` under the SIL OFL.

## Components

- **Ribbon button** (`.ribbon-button`): gold satin tag with a swallowtail cut on the trailing end
  (`clip-path`, five points). Hover lengthens the tail. Disabled turns grey.
- **Ribbon tag radio** (`.pill`): the same cut, pale until chosen, red when chosen.
- **Catalogue list**: 4px ink rule on top, 1.5px ink rule between entries, no cards.
- **Tick** (`.item-check`): round, red when chosen.
- **Rosette** (`Rosette` in `app/components/art.tsx`): three pleated satin rings, gold centre with
  a pet silhouette or a price, two notched tails with vertical labels.
- **Box** (`BoxScene`): kraft box; items rise out of it when chosen and drop back in when removed.

## Motion

One authored moment: when the box changes, the builder's rosette swings back to rest (head settles
from -24deg, tails swing like ribbon on a pin). Items pack and unpack with an expo ease-out.
The hero rosette pins on once at load. Everything is off under `prefers-reduced-motion`.

## Layout

Bands run full width. Sections alternate blue, white, turf, blue, white, red, white, blue to pace the
scroll. Text sections use a 4:8 split with the heading on the left and the catalogue list on the
right; on phones every split stacks.

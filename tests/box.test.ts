import {describe, expect, it} from 'vitest';
import {
  deliveriesPerYear,
  formatCents,
  parseBoxSelection,
  presetSelection,
  priceBox,
} from '~/lib/box';
import {localCatalog} from '~/lib/catalog/local';

const PLAN_4 = 'gid://shopify/SellingPlan/6900004';
const PLAN_8 = 'gid://shopify/SellingPlan/6900008';

function form(fields: [string, string][]) {
  const data = new FormData();
  for (const [k, v] of fields) data.append(k, v);
  return data;
}

describe('parseBoxSelection', () => {
  it('accepts a valid dog box and keeps catalog order', () => {
    const result = parseBoxSelection(
      form([
        ['pet', 'dog'],
        ['size', 'l'],
        ['item', 'dental-chews'],
        ['item', 'compostable-waste-bags'],
        ['plan', PLAN_4],
      ]),
      localCatalog,
    );
    expect(result).toEqual({
      ok: true,
      selection: {
        pet: 'dog',
        size: 'l',
        items: ['compostable-waste-bags', 'dental-chews'],
        qty: {'compostable-waste-bags': 1, 'dental-chews': 1},
        planId: PLAN_4,
      },
    });
  });

  it('ignores a size sent with a cat box', () => {
    const result = parseBoxSelection(
      form([
        ['pet', 'cat'],
        ['size', 'l'],
        ['item', 'pine-pellet-litter'],
        ['plan', PLAN_4],
      ]),
      localCatalog,
    );
    expect(result.ok && result.selection.size).toBeNull();
  });

  it.each([
    [[['pet', 'hamster']], 'Choose a dog or a cat box.'],
    [[['pet', 'dog'], ['size', 'xl']], 'Choose your dog’s size.'],
    [[['pet', 'dog'], ['size', 'm'], ['plan', PLAN_4]], 'Pick at least one item for the box.'],
    [
      [['pet', 'dog'], ['size', 'm'], ['item', 'pine-pellet-litter'], ['plan', PLAN_4]],
      'One of the items isn’t available for this box.',
    ],
    [
      [['pet', 'dog'], ['size', 'm'], ['item', '<script>'], ['plan', PLAN_4]],
      'One of the items isn’t available for this box.',
    ],
    [
      [['pet', 'dog'], ['size', 'm'], ['item', 'paw-balm'], ['qty.paw-balm', '4'], ['plan', PLAN_4]],
      'Choose between 1 and 3 of each item.',
    ],
    [
      [['pet', 'dog'], ['size', 'm'], ['item', 'paw-balm'], ['qty.paw-balm', '1.5'], ['plan', PLAN_4]],
      'Choose between 1 and 3 of each item.',
    ],
    [
      [['pet', 'dog'], ['size', 'm'], ['item', 'paw-balm'], ['plan', 'gid://shopify/SellingPlan/1']],
      'Choose how often the box arrives.',
    ],
  ] as [[string, string][], string][])('rejects %j', (fields, error) => {
    expect(parseBoxSelection(form(fields), localCatalog)).toEqual({ok: false, error});
  });
});

describe('priceBox', () => {
  it('reads quantities from the form', () => {
    const result = parseBoxSelection(
      form([
        ['pet', 'cat'],
        ['item', 'pine-pellet-litter'],
        ['qty.pine-pellet-litter', '3'],
        ['plan', PLAN_4],
      ]),
      localCatalog,
    );
    expect(result.ok && result.selection.qty).toEqual({'pine-pellet-litter': 3});
  });

  it('prices a medium dog box with the subscription saving', () => {
    const selection = {
      pet: 'dog' as const,
      size: 'm' as const,
      items: ['compostable-waste-bags', 'oat-aloe-shampoo-refill', 'dental-chews', 'paw-balm'],
      planId: PLAN_4,
    };
    const box = priceBox(selection, localCatalog)!;
    // 9 + 12 + 16 + 7 = 44, minus 10%
    expect(box.subtotalCents).toBe(4400);
    expect(box.discountCents).toBe(440);
    expect(box.totalCents).toBe(3960);
    expect(box.deliveriesPerYear).toBe(13);
    expect(box.perMonthCents).toBe(Math.round((3960 * 52) / 4 / 12));
  });

  it('uses the size variant for sized items', () => {
    const large = priceBox(presetSelection('big-dog', localCatalog), localCatalog)!;
    const chews = large.lines.find((l) => l.item.handle === 'dental-chews')!;
    expect(chews.variant.detail).toBe('30 large chews');
  });

  it('multiplies each line by its quantity', () => {
    const box = priceBox(presetSelection('cat', localCatalog), localCatalog)!;
    // litter 16 x 2 + liners 6 + treats 8 = 46, minus 10%
    expect(box.subtotalCents).toBe(4600);
    expect(box.totalCents).toBe(4140);
  });

  it('refuses a quantity above the limit', () => {
    expect(
      priceBox(
        {pet: 'cat', size: null, items: ['pine-pellet-litter'], qty: {'pine-pellet-litter': 9}, planId: PLAN_4},
        localCatalog,
      ),
    ).toBeNull();
  });

  it('returns null for a selection that no longer matches the catalog', () => {
    expect(
      priceBox({pet: 'cat', size: null, items: ['paw-balm'], planId: PLAN_8}, localCatalog),
    ).toBeNull();
  });
});

describe('helpers', () => {
  it('counts deliveries in a year', () => {
    expect([4, 6, 8].map(deliveriesPerYear)).toEqual([13, 9, 7]);
  });
  it('formats cents as dollars', () => {
    expect(formatCents(3960)).toBe('$39.60');
  });
});

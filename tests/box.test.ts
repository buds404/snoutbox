import {describe, expect, it} from 'vitest';
import {
  boxName,
  deliveriesPerYear,
  emptySelection,
  formatCents,
  matchingPreset,
  parseBoxSelection,
  presetSelection,
  priceBox,
  selectionFields,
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
  it('accepts a mixed dog and cat box, keeps catalog order and fills default sizes', () => {
    const result = parseBoxSelection(
      form([
        ['item', 'pine-pellet-litter'],
        ['item', 'compostable-waste-bags'],
        ['pack.compostable-waste-bags', '180'],
        ['qty.pine-pellet-litter', '2'],
        ['plan', PLAN_4],
      ]),
      localCatalog,
    );
    expect(result).toEqual({
      ok: true,
      selection: {
        items: ['compostable-waste-bags', 'pine-pellet-litter'],
        qty: {'compostable-waste-bags': 1, 'pine-pellet-litter': 2},
        pack: {'compostable-waste-bags': '180', 'pine-pellet-litter': '5'},
        planId: PLAN_4,
      },
    });
  });

  it.each([
    [[['plan', PLAN_4]], 'Pick at least one item for the box.'],
    [[['item', '<script>'], ['plan', PLAN_4]], 'One of the items isn’t available any more.'],
    [
      [['item', 'paw-balm'], ['qty.paw-balm', '4'], ['plan', PLAN_4]],
      'Choose between 1 and 3 of each item.',
    ],
    [
      [['item', 'paw-balm'], ['qty.paw-balm', '1.5'], ['plan', PLAN_4]],
      'Choose between 1 and 3 of each item.',
    ],
    [
      [['item', 'paw-balm'], ['pack.paw-balm', '999'], ['plan', PLAN_4]],
      'Choose a size for Paw balm.',
    ],
    [
      [['item', 'paw-balm'], ['plan', 'gid://shopify/SellingPlan/1']],
      'Choose how often the box arrives.',
    ],
  ] as [[string, string][], string][])('rejects %j', (fields, error) => {
    expect(parseBoxSelection(form(fields), localCatalog)).toEqual({ok: false, error});
  });

  it('round-trips through selectionFields', () => {
    const selection = presetSelection('big-dog', localCatalog);
    const parsed = parseBoxSelection(selectionFields(selection), localCatalog);
    expect(parsed).toEqual({ok: true, selection});
  });
});

describe('priceBox', () => {
  it('prices each item at its chosen size, with the subscription saving', () => {
    const box = priceBox(
      {
        items: ['compostable-waste-bags', 'paw-balm'],
        pack: {'compostable-waste-bags': '60'},
        planId: PLAN_4,
      },
      localCatalog,
    )!;
    // 60 bags at 6 + default 60 g balm at 7 = 13, minus 10%
    expect(box.subtotalCents).toBe(1300);
    expect(box.discountCents).toBe(130);
    expect(box.totalCents).toBe(1170);
    expect(box.deliveriesPerYear).toBe(13);
    expect(box.perMonthCents).toBe(Math.round((1170 * 52) / 4 / 12));
  });

  it('uses the preset’s pack sizes', () => {
    const big = priceBox(presetSelection('big-dog', localCatalog), localCatalog)!;
    const chews = big.lines.find((l) => l.item.handle === 'dental-chews')!;
    expect(chews.variant.detail).toBe('Large dog');
    expect(chews.quantity).toBe(2);
  });

  it('multiplies each line by its quantity', () => {
    const box = priceBox(presetSelection('cat', localCatalog), localCatalog)!;
    // 10 kg litter 28 + liners 6 + treats 8 = 42, minus 10%
    expect(box.subtotalCents).toBe(4200);
    expect(box.totalCents).toBe(3780);
  });

  it('refuses a quantity above the limit', () => {
    expect(
      priceBox(
        {items: ['pine-pellet-litter'], qty: {'pine-pellet-litter': 9}, planId: PLAN_4},
        localCatalog,
      ),
    ).toBeNull();
  });

  it('returns null for a selection that no longer matches the catalog', () => {
    expect(priceBox({items: ['gone'], planId: PLAN_8}, localCatalog)).toBeNull();
    expect(
      priceBox({items: ['paw-balm'], pack: {'paw-balm': 'huge'}, planId: PLAN_8}, localCatalog),
    ).toBeNull();
  });
});

describe('boxes and presets', () => {
  it('names a box from what is in it', () => {
    expect(boxName(emptySelection(localCatalog), localCatalog)).toBe('Your box');
    expect(boxName({items: ['paw-balm']}, localCatalog)).toBe('Dog box');
    expect(boxName({items: ['paw-balm', 'pine-pellet-litter']}, localCatalog)).toBe(
      'Dog and cat box',
    );
  });

  it('recognises a preset until it changes', () => {
    const cat = presetSelection('cat', localCatalog);
    expect(matchingPreset(cat, localCatalog)).toBe('cat');
    expect(
      matchingPreset({...cat, pack: {...cat.pack, 'pine-pellet-litter': '5'}}, localCatalog),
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

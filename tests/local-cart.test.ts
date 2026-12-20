import {describe, expect, it} from 'vitest';
import type {HydrogenSession} from '@shopify/hydrogen';
import {MAX_BOXES_IN_CART, presetSelection} from '~/lib/box';
import {localCatalog} from '~/lib/catalog/local';
import {createLocalCart} from '~/lib/cart/local';

function memorySession(initial: Record<string, unknown> = {}) {
  const store = new Map(Object.entries(initial));
  return {
    isPending: false,
    get: (key: string) => store.get(key),
    set: (key: string, value: unknown) => void store.set(key, value),
    has: (key: string) => store.has(key),
    unset: (key: string) => void store.delete(key),
    commit: async () => '',
  } as unknown as HydrogenSession;
}

describe('local cart', () => {
  it('adds, prices and removes a box', async () => {
    const cart = createLocalCart(memorySession(), localCatalog);
    expect(await cart.addBox(presetSelection('cat', localCatalog))).toEqual({ok: true});

    const {boxes, totalCents, checkoutUrl} = await cart.get();
    expect(boxes).toHaveLength(1);
    expect(totalCents).toBe(3780);
    expect(checkoutUrl).toBeNull();

    expect(await cart.removeBox(boxes[0]!.id)).toEqual({ok: true});
    expect((await cart.get()).boxes).toHaveLength(0);
  });

  it(`stops at ${MAX_BOXES_IN_CART} boxes`, async () => {
    const cart = createLocalCart(memorySession(), localCatalog);
    for (let i = 0; i < MAX_BOXES_IN_CART; i++) {
      await cart.addBox(presetSelection('cat', localCatalog));
    }
    const result = await cart.addBox(presetSelection('cat', localCatalog));
    expect(result.ok).toBe(false);
  });

  it('replaces a box in place', async () => {
    const cart = createLocalCart(memorySession(), localCatalog);
    await cart.addBox(presetSelection('small-dog', localCatalog));
    await cart.addBox(presetSelection('cat', localCatalog));
    const [first] = (await cart.get()).boxes;
    const edited = {...first!.box.selection, qty: {...first!.box.selection.qty, 'dental-chews': 3}};

    expect(await cart.replaceBox(first!.id, edited)).toEqual({ok: true});
    const {boxes} = await cart.get();
    expect(boxes.map((b) => b.id)[0]).toBe(first!.id);
    expect(boxes[0]!.box.lines.find((l) => l.item.handle === 'dental-chews')!.quantity).toBe(3);
    expect((await cart.replaceBox('nope', edited)).ok).toBe(false);
  });

  it('drops stored entries that are malformed or no longer valid', async () => {
    const session = memorySession({
      'snoutbox-cart': [
        {id: 'a', selection: presetSelection('cat', localCatalog)},
        {id: 'b', selection: {items: ['gone'], planId: 'x'}},
        {id: 3, selection: null},
        'junk',
      ],
    });
    const {boxes} = await createLocalCart(session, localCatalog).get();
    expect(boxes.map((b) => b.id)).toEqual(['a']);
  });
});

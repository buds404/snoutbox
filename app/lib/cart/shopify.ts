import type {HydrogenCart} from '@shopify/hydrogen';
import {
  MAX_BOXES_IN_CART,
  priceBox,
  type BoxSelection,
} from '~/lib/box';
import type {Catalog} from '~/lib/catalog/types';
import type {CartBox, CartService, SnoutCart} from './types';

/**
 * Cart backed by the Storefront API through Hydrogen's cart handler.
 *
 * A box is a group of subscription lines that share one selling plan and a
 * private `_snoutbox_box` line attribute. Shopify prices the cart at
 * checkout; the totals shown here come from the same catalog prices.
 */
const BOX_ATTRIBUTE = '_snoutbox_box';

type Line = {
  id: string;
  quantity: number;
  attributes: {key: string; value?: string | null}[];
  merchandise: {id?: string};
  sellingPlanAllocation?: {sellingPlan: {id: string}} | null;
};

export function createShopifyCart(cart: HydrogenCart, catalog: Catalog): CartService {
  async function readLines() {
    const current = await cart.get();
    const lines = (current?.lines.nodes ?? []) as Line[];
    const groups = new Map<string, Line[]>();
    for (const line of lines) {
      const boxId = line.attributes.find((a) => a.key === BOX_ATTRIBUTE)?.value;
      if (!boxId) continue;
      groups.set(boxId, [...(groups.get(boxId) ?? []), line]);
    }
    return {checkoutUrl: current?.checkoutUrl ?? null, groups};
  }

  function toSelection(lines: Line[]): BoxSelection | null {
    const planId = lines[0]?.sellingPlanAllocation?.sellingPlan.id;
    if (!planId) return null;
    const items: string[] = [];
    const qty: Record<string, number> = {};
    const pack: Record<string, string> = {};
    for (const line of lines) {
      for (const item of catalog.items) {
        const variant = item.variants.find((v) => v.id === line.merchandise.id);
        if (!variant) continue;
        if (!items.includes(item.handle)) items.push(item.handle);
        qty[item.handle] = (qty[item.handle] ?? 0) + line.quantity;
        pack[item.handle] = variant.key;
      }
    }
    return items.length ? {items, qty, pack, planId} : null;
  }

  function linesFor(selection: BoxSelection, boxId: string) {
    const box = priceBox(selection, catalog);
    if (!box) return null;
    return box.lines.map(({variant, quantity}) => ({
      merchandiseId: variant.id,
      quantity,
      sellingPlanId: box.plan.id,
      attributes: [{key: BOX_ATTRIBUTE, value: boxId}],
    }));
  }

  return {
    async get(): Promise<SnoutCart> {
      const {checkoutUrl, groups} = await readLines();
      const boxes: CartBox[] = [];
      for (const [id, lines] of groups) {
        const selection = toSelection(lines);
        const box = selection && priceBox(selection, catalog);
        if (box) boxes.push({id, box});
      }
      return {
        boxes,
        totalCents: boxes.reduce((sum, b) => sum + b.box.totalCents, 0),
        checkoutUrl,
      };
    },

    async addBox(selection) {
      const {groups} = await readLines();
      if (groups.size >= MAX_BOXES_IN_CART) {
        return {
          ok: false,
          error: `A cart holds up to ${MAX_BOXES_IN_CART} boxes. Remove one to add this box.`,
        };
      }
      const lines = linesFor(selection, crypto.randomUUID());
      if (!lines) return {ok: false, error: 'This box can’t be priced right now. Try again.'};
      const result = await cart.addLines(lines);
      const userError = result.userErrors?.[0];
      return userError ? {ok: false, error: userError.message} : {ok: true};
    },

    async replaceBox(boxId, selection) {
      const {groups} = await readLines();
      const old = groups.get(boxId);
      if (!old) return {ok: false, error: 'That box is no longer in your cart.'};
      const wanted = linesFor(selection, boxId);
      if (!wanted) return {ok: false, error: 'This box can’t be priced right now. Try again.'};

      // Shopify merges lines that share a variant, plan and attributes, so edit
      // in place: update lines that stay, add new ones, remove the rest.
      const toUpdate: {id: string; quantity: number; sellingPlanId: string}[] = [];
      const toAdd: typeof wanted = [];
      const kept = new Set<string>();
      for (const line of wanted) {
        const match = old.find((l) => l.merchandise.id === line.merchandiseId && !kept.has(l.id));
        if (match) {
          kept.add(match.id);
          toUpdate.push({id: match.id, quantity: line.quantity, sellingPlanId: line.sellingPlanId});
        } else {
          toAdd.push(line);
        }
      }
      const toRemove = old.filter((l) => !kept.has(l.id)).map((l) => l.id);

      for (const step of [
        toAdd.length ? () => cart.addLines(toAdd) : null,
        toUpdate.length ? () => cart.updateLines(toUpdate) : null,
        toRemove.length ? () => cart.removeLines(toRemove) : null,
      ]) {
        if (!step) continue;
        const result = await step();
        const userError = result.userErrors?.[0];
        if (userError) return {ok: false, error: userError.message};
      }
      return {ok: true};
    },

    async removeBox(boxId) {
      const {groups} = await readLines();
      const lines = groups.get(boxId);
      if (!lines) return {ok: false, error: 'That box is no longer in your cart.'};
      const result = await cart.removeLines(lines.map((l) => l.id));
      const userError = result.userErrors?.[0];
      return userError ? {ok: false, error: userError.message} : {ok: true};
    },
  };
}

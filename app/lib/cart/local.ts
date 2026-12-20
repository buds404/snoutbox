import type {HydrogenSession} from '@shopify/hydrogen';
import {MAX_BOXES_IN_CART, priceBox, type BoxSelection} from '~/lib/box';
import type {Catalog} from '~/lib/catalog/types';
import type {CartBox, CartService, SnoutCart} from './types';

/**
 * Cart kept in the signed, httpOnly session cookie.
 *
 * Only selections are stored. Prices are recomputed from the catalog on every
 * read, and stored entries that no longer validate are dropped.
 */
const SESSION_KEY = 'snoutbox-cart';

interface StoredBox {
  id: string;
  selection: BoxSelection;
}

function readStored(session: HydrogenSession): StoredBox[] {
  const raw: unknown = session.get(SESSION_KEY);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry: unknown): entry is StoredBox => {
      if (typeof entry !== 'object' || entry === null) return false;
      const {id, selection} = entry as Record<string, unknown>;
      return typeof id === 'string' && typeof selection === 'object' && selection !== null;
    })
    .slice(0, MAX_BOXES_IN_CART);
}

export function createLocalCart(session: HydrogenSession, catalog: Catalog): CartService {
  const resolve = (): CartBox[] =>
    readStored(session).flatMap(({id, selection}) => {
      const box = priceBox(selection, catalog);
      return box ? [{id, box}] : [];
    });

  return {
    async get(): Promise<SnoutCart> {
      const boxes = resolve();
      return {
        boxes,
        totalCents: boxes.reduce((sum, b) => sum + b.box.totalCents, 0),
        checkoutUrl: null,
      };
    },

    async addBox(selection) {
      const stored = readStored(session);
      if (stored.length >= MAX_BOXES_IN_CART) {
        return {
          ok: false,
          error: `A cart holds up to ${MAX_BOXES_IN_CART} boxes. Remove one to add this box.`,
        };
      }
      if (!priceBox(selection, catalog)) {
        return {ok: false, error: 'This box can’t be priced right now. Try again.'};
      }
      session.set(SESSION_KEY, [...stored, {id: crypto.randomUUID(), selection}]);
      return {ok: true};
    },

    async replaceBox(boxId, selection) {
      const stored = readStored(session);
      const index = stored.findIndex((b) => b.id === boxId);
      if (index === -1) return {ok: false, error: 'That box is no longer in your cart.'};
      if (!priceBox(selection, catalog)) {
        return {ok: false, error: 'This box can’t be priced right now. Try again.'};
      }
      const next = [...stored];
      next[index] = {id: boxId, selection};
      session.set(SESSION_KEY, next);
      return {ok: true};
    },

    async removeBox(boxId) {
      const stored = readStored(session);
      const next = stored.filter((b) => b.id !== boxId);
      if (next.length === stored.length) {
        return {ok: false, error: 'That box is no longer in your cart.'};
      }
      session.set(SESSION_KEY, next);
      return {ok: true};
    },
  };
}

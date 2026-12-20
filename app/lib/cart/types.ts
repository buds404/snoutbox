import type {BoxSelection, PricedBox} from '~/lib/box';

export interface CartBox {
  /** Opaque id for one box in the cart. */
  id: string;
  box: PricedBox;
}

export interface SnoutCart {
  boxes: CartBox[];
  totalCents: number;
  /** Shopify checkout URL. Null while running on the local catalog. */
  checkoutUrl: string | null;
}

export type CartResult = {ok: true} | {ok: false; error: string};

export interface CartService {
  get(): Promise<SnoutCart>;
  addBox(selection: BoxSelection): Promise<CartResult>;
  /** Swaps a box in the cart for an edited version, keeping its place. */
  replaceBox(boxId: string, selection: BoxSelection): Promise<CartResult>;
  removeBox(boxId: string): Promise<CartResult>;
}

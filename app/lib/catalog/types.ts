/**
 * Catalog types used across the storefront.
 *
 * They mirror the parts of the Shopify Storefront API we rely on
 * (ProductVariant, MoneyV2, SellingPlan) so the local catalog and the
 * live Storefront API adapter return exactly the same shape.
 */

export type Pet = 'dog' | 'cat';

export interface Money {
  /** Decimal string, as the Storefront API returns it. */
  amount: string;
  currencyCode: 'USD';
}

/** A product that can go in a box. One Shopify product with one variant per pack size. */
export interface BoxItem {
  /** Shopify product handle. Stable key used in forms and the cart. */
  handle: string;
  /** Which pet it's made for. Used to group products, not to limit a box. */
  pet: Pet;
  title: string;
  /** Short line under the title. */
  detail: string;
  /** Key for the product image in app/lib/products.ts. */
  art: ItemArt;
  /** Pack sizes, smallest first. */
  variants: BoxVariant[];
  /** Key of the pack size a new box starts with. */
  defaultVariant: string;
  /** True for the refill item that arrives with a reusable bottle in box one. */
  refill?: boolean;
}

export interface BoxVariant {
  /** Short stable key used in forms and URLs, such as "120". */
  key: string;
  /** gid://shopify/ProductVariant/... */
  id: string;
  /** The pack size as customers read it, such as "120 bags". */
  detail: string;
  price: Money;
  availableForSale: boolean;
}

export type ItemArt =
  | 'bags'
  | 'pouch'
  | 'chews'
  | 'balm'
  | 'litter'
  | 'liners'
  | 'treats'
  | 'foam';

/** Mirrors a Shopify SellingPlan inside a "Snoutbox delivery" plan group. */
export interface DeliveryPlan {
  /** gid://shopify/SellingPlan/... */
  id: string;
  name: string;
  intervalWeeks: 4 | 6 | 8;
  /** Percentage off each subscribed line, from the plan's price adjustment. */
  discountPercent: number;
}

export interface Catalog {
  source: 'local' | 'shopify';
  items: BoxItem[];
  plans: DeliveryPlan[];
}

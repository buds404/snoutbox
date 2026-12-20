/**
 * Catalog types used across the storefront.
 *
 * They mirror the parts of the Shopify Storefront API we rely on
 * (ProductVariant, MoneyV2, SellingPlan) so the local catalog and the
 * live Storefront API adapter return exactly the same shape.
 */

export type Pet = 'dog' | 'cat';
export type DogSize = 's' | 'm' | 'l';

export interface Money {
  /** Decimal string, as the Storefront API returns it. */
  amount: string;
  currencyCode: 'USD';
}

/** A box item. One Shopify product, one variant per pet size where relevant. */
export interface BoxItem {
  /** Shopify product handle. Stable key used in forms and the cart. */
  handle: string;
  pet: Pet;
  title: string;
  /** Short line under the title, such as the pack size. */
  detail: string;
  /** Key for the product image in app/lib/products.ts. */
  art: ItemArt;
  /** Variants keyed by dog size, or a single `one` variant. */
  variants: Partial<Record<DogSize | 'one', BoxVariant>>;
  /** True for the refill item that arrives with a reusable bottle in box one. */
  refill?: boolean;
}

export interface BoxVariant {
  /** gid://shopify/ProductVariant/... */
  id: string;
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

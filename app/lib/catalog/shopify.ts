import type {Storefront} from '@shopify/hydrogen';
import type {
  BoxItem,
  BoxVariant,
  Catalog,
  DeliveryPlan,
  ItemArt,
  Pet,
} from './types';

/**
 * Storefront API adapter.
 *
 * Products tagged `snoutbox` make up the box. Each one carries three
 * metafields (snoutbox.pet, snoutbox.art, snoutbox.refill) and belongs to the
 * "Snoutbox delivery" selling plan group. Each variant is one pack size; the
 * variant title is what customers see, such as "120 bags". The cheapest
 * available variant is the one a new box starts with.
 */
export const SNOUTBOX_CATALOG_QUERY = `#graphql
  query SnoutboxCatalog($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    products(first: 30, query: "tag:snoutbox", sortKey: CREATED_AT) {
      nodes {
        handle
        title
        description
        pet: metafield(namespace: "snoutbox", key: "pet") {
          value
        }
        art: metafield(namespace: "snoutbox", key: "art") {
          value
        }
        refill: metafield(namespace: "snoutbox", key: "refill") {
          value
        }
        variants(first: 6) {
          nodes {
            id
            title
            availableForSale
            price {
              amount
              currencyCode
            }
          }
        }
        sellingPlanGroups(first: 1) {
          nodes {
            sellingPlans(first: 5) {
              nodes {
                id
                name
                options {
                  name
                  value
                }
                priceAdjustments {
                  adjustmentValue {
                    ... on SellingPlanPercentagePriceAdjustment {
                      adjustmentPercentage
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
` as const;

const ARTS: readonly ItemArt[] = [
  'bags',
  'pouch',
  'chews',
  'balm',
  'litter',
  'liners',
  'treats',
  'foam',
];

/** A form-safe key from a variant title: "120 bags" becomes "120-bags". */
export function variantKey(title: string) {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32) || 'one'
  );
}
const INTERVALS = [4, 6, 8] as const;

export async function loadShopifyCatalog(storefront: Storefront): Promise<Catalog> {
  const {products} = await storefront.query(SNOUTBOX_CATALOG_QUERY, {
    cache: storefront.CacheShort(),
  });

  const items: BoxItem[] = [];
  const plans = new Map<string, DeliveryPlan>();

  for (const product of products.nodes) {
    const pet = product.pet?.value as Pet | undefined;
    const art = product.art?.value as ItemArt | undefined;
    if ((pet !== 'dog' && pet !== 'cat') || !art || !ARTS.includes(art)) continue;

    const variants: BoxVariant[] = [];
    for (const v of product.variants.nodes) {
      if (v.price.currencyCode !== 'USD') continue;
      const detail = v.title === 'Default Title' ? '' : v.title;
      const key = variantKey(detail);
      if (variants.some((existing) => existing.key === key)) continue;
      variants.push({
        key,
        id: v.id,
        detail,
        price: {amount: v.price.amount, currencyCode: 'USD'},
        availableForSale: v.availableForSale,
      });
    }
    variants.sort((a, b) => Number(a.price.amount) - Number(b.price.amount));
    const startWith = variants.find((v) => v.availableForSale) ?? variants[0];
    if (!startWith) continue;

    for (const group of product.sellingPlanGroups.nodes) {
      for (const plan of group.sellingPlans.nodes) {
        const weeks = Number.parseInt(plan.options[0]?.value ?? '', 10);
        const interval = INTERVALS.find((w) => w === weeks);
        if (!interval || plans.has(plan.id)) continue;
        const adjustment = plan.priceAdjustments[0]?.adjustmentValue;
        plans.set(plan.id, {
          id: plan.id,
          name: plan.name,
          intervalWeeks: interval,
          discountPercent:
            adjustment && 'adjustmentPercentage' in adjustment
              ? adjustment.adjustmentPercentage
              : 0,
        });
      }
    }

    items.push({
      handle: product.handle,
      pet,
      title: product.title,
      detail: product.description.slice(0, 80),
      art,
      variants,
      defaultVariant: startWith.key,
      refill: product.refill?.value === 'true',
    });
  }

  return {
    source: 'shopify',
    items,
    plans: [...plans.values()].sort((a, b) => a.intervalWeeks - b.intervalWeeks),
  };
}

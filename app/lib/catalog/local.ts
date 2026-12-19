import type {BoxItem, Catalog, DeliveryPlan, Money} from './types';

/**
 * Local catalog used when no Shopify store is linked.
 *
 * Prices are sample figures for the concept brand. The ids follow Shopify's
 * global id format so swapping to a live store only changes the data source.
 */

const usd = (amount: number): Money => ({
  amount: amount.toFixed(2),
  currencyCode: 'USD',
});

const variant = (id: number, detail: string, price: number) => ({
  id: `gid://shopify/ProductVariant/${id}`,
  detail,
  price: usd(price),
  availableForSale: true,
});

export const LOCAL_ITEMS: BoxItem[] = [
  {
    handle: 'compostable-waste-bags',
    pet: 'dog',
    title: 'Compostable waste bags',
    detail: 'Plant-starch film on a paper core',
    art: 'bags',
    variants: {
      s: variant(4710001, '90 bags', 8),
      m: variant(4710002, '120 bags', 9),
      l: variant(4710003, '150 bags', 11),
    },
  },
  {
    handle: 'oat-aloe-shampoo-refill',
    pet: 'dog',
    title: 'Oat and aloe shampoo refill',
    detail: 'Pour into the bottle from your first box',
    art: 'pouch',
    refill: true,
    variants: {one: variant(4710010, '500 ml pouch', 12)},
  },
  {
    handle: 'dental-chews',
    pet: 'dog',
    title: 'Dental chews',
    detail: 'Sized to the dog',
    art: 'chews',
    variants: {
      s: variant(4710021, '30 small chews', 14),
      m: variant(4710022, '30 medium chews', 16),
      l: variant(4710023, '30 large chews', 19),
    },
  },
  {
    handle: 'paw-balm',
    pet: 'dog',
    title: 'Paw balm',
    detail: 'For cracked pads after long walks',
    art: 'balm',
    variants: {one: variant(4710030, '60 g tin', 7)},
  },
  {
    handle: 'pine-pellet-litter',
    pet: 'cat',
    title: 'Pine pellet litter',
    detail: 'Swells and breaks down to sawdust',
    art: 'litter',
    variants: {one: variant(4720001, '5 kg paper sack', 16)},
  },
  {
    handle: 'compostable-litter-liners',
    pet: 'cat',
    title: 'Compostable tray liners',
    detail: 'Fits trays up to 50 cm',
    art: 'liners',
    variants: {one: variant(4720010, '30 liners', 6)},
  },
  {
    handle: 'dental-crunch-treats',
    pet: 'cat',
    title: 'Dental crunch treats',
    detail: 'Chicken and parsley',
    art: 'treats',
    variants: {one: variant(4720020, '120 g jar', 8)},
  },
  {
    handle: 'waterless-foam-refill',
    pet: 'cat',
    title: 'Waterless foam shampoo refill',
    detail: 'Pour into the pump from your first box',
    art: 'foam',
    refill: true,
    variants: {one: variant(4720030, '250 ml pouch', 10)},
  },
];

export const LOCAL_PLANS: DeliveryPlan[] = [
  {
    id: 'gid://shopify/SellingPlan/6900004',
    name: 'Every 4 weeks',
    intervalWeeks: 4,
    discountPercent: 10,
  },
  {
    id: 'gid://shopify/SellingPlan/6900006',
    name: 'Every 6 weeks',
    intervalWeeks: 6,
    discountPercent: 10,
  },
  {
    id: 'gid://shopify/SellingPlan/6900008',
    name: 'Every 8 weeks',
    intervalWeeks: 8,
    discountPercent: 10,
  },
];

export const localCatalog: Catalog = {
  source: 'local',
  items: LOCAL_ITEMS,
  plans: LOCAL_PLANS,
};

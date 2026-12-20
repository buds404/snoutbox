import type {BoxItem, BoxVariant, Catalog, DeliveryPlan, Money} from './types';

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

const variant = (key: string, id: number, detail: string, price: number): BoxVariant => ({
  key,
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
    variants: [
      variant('60', 4710001, '60 bags', 6),
      variant('120', 4710002, '120 bags', 9),
      variant('180', 4710003, '180 bags', 12),
    ],
    defaultVariant: '120',
  },
  {
    handle: 'oat-aloe-shampoo-refill',
    pet: 'dog',
    title: 'Oat and aloe shampoo refill',
    detail: 'Pour into the bottle from your first box',
    art: 'pouch',
    refill: true,
    variants: [
      variant('250', 4710011, '250 ml', 7),
      variant('500', 4710010, '500 ml', 12),
      variant('1000', 4710012, '1 litre', 20),
    ],
    defaultVariant: '500',
  },
  {
    handle: 'dental-chews',
    pet: 'dog',
    title: 'Dental chews',
    detail: '30 chews, sized to the dog',
    art: 'chews',
    variants: [
      variant('s', 4710021, 'Small dog', 14),
      variant('m', 4710022, 'Medium dog', 16),
      variant('l', 4710023, 'Large dog', 19),
    ],
    defaultVariant: 'm',
  },
  {
    handle: 'paw-balm',
    pet: 'dog',
    title: 'Paw balm',
    detail: 'For cracked pads after long walks',
    art: 'balm',
    variants: [variant('30', 4710031, '30 g tin', 4.5), variant('60', 4710030, '60 g tin', 7)],
    defaultVariant: '60',
  },
  {
    handle: 'pine-pellet-litter',
    pet: 'cat',
    title: 'Pine pellet litter',
    detail: 'Swells and breaks down to sawdust',
    art: 'litter',
    variants: [
      variant('5', 4720001, '5 kg sack', 16),
      variant('10', 4720002, '10 kg sack', 28),
    ],
    defaultVariant: '5',
  },
  {
    handle: 'compostable-litter-liners',
    pet: 'cat',
    title: 'Compostable tray liners',
    detail: 'Fits trays up to 50 cm',
    art: 'liners',
    variants: [variant('15', 4720011, '15 liners', 3.5), variant('30', 4720010, '30 liners', 6)],
    defaultVariant: '30',
  },
  {
    handle: 'dental-crunch-treats',
    pet: 'cat',
    title: 'Dental crunch treats',
    detail: 'Chicken and parsley',
    art: 'treats',
    variants: [variant('60', 4720021, '60 g jar', 4.5), variant('120', 4720020, '120 g jar', 8)],
    defaultVariant: '120',
  },
  {
    handle: 'waterless-foam-refill',
    pet: 'cat',
    title: 'Waterless foam shampoo refill',
    detail: 'Pour into the pump from your first box',
    art: 'foam',
    refill: true,
    variants: [variant('250', 4720030, '250 ml', 10), variant('500', 4720031, '500 ml', 18)],
    defaultVariant: '250',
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

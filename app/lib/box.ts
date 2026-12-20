import type {BoxItem, BoxVariant, Catalog, DeliveryPlan, Money} from './catalog/types';

/**
 * Box rules shared by the builder (client) and the cart action (server).
 *
 * A box is any mix of products, for a dog, a cat or both. The server never
 * trusts prices or ids from the browser: it re-reads the selection from form
 * fields, checks every value against the catalog and prices the box itself.
 */

export interface BoxSelection {
  /** Product handles, in catalog order, no duplicates. */
  items: string[];
  /** How many of each item. A handle that is missing here counts as one. */
  qty?: Record<string, number>;
  /** Chosen pack size (variant key) per item. Missing means the item's default. */
  pack?: Record<string, string>;
  planId: string;
}

export interface BoxLine {
  item: BoxItem;
  variant: BoxVariant;
  quantity: number;
}

export interface PricedBox {
  selection: BoxSelection;
  plan: DeliveryPlan;
  lines: BoxLine[];
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  /** Average spend per calendar month at this delivery interval. */
  perMonthCents: number;
  deliveriesPerYear: number;
}

export type ParseResult =
  | {ok: true; selection: BoxSelection}
  | {ok: false; error: string};

export const MAX_BOXES_IN_CART = 3;
/** The most of any one item a single box can hold. */
export const MAX_PER_ITEM = 3;

/** How many of an item the selection holds (0 when it isn't in the box). */
export function quantityOf(selection: Pick<BoxSelection, 'items' | 'qty'>, handle: string) {
  if (!selection.items.includes(handle)) return 0;
  return selection.qty?.[handle] ?? 1;
}

/** The pack size chosen for an item, falling back to its default. */
export function variantOf(item: BoxItem, selection: Pick<BoxSelection, 'pack'>) {
  const key = selection.pack?.[item.handle] ?? item.defaultVariant;
  return item.variants.find((v) => v.key === key) ?? null;
}

/** Reads a box selection from submitted form fields or URL params and validates it. */
export function parseBoxSelection(
  fields: FormData | URLSearchParams,
  catalog: Catalog,
): ParseResult {
  const wanted = new Set(
    fields.getAll('item').filter((v): v is string => typeof v === 'string'),
  );
  const found = catalog.items.filter((item) => wanted.has(item.handle));

  // Anything left over is a handle that isn't in the catalog.
  if (found.length !== wanted.size) {
    return {ok: false, error: 'One of the items isn’t available any more.'};
  }
  if (found.length === 0) {
    return {ok: false, error: 'Pick at least one item for the box.'};
  }

  const qty: Record<string, number> = {};
  const pack: Record<string, string> = {};
  for (const item of found) {
    const raw = fields.get(`qty.${item.handle}`);
    const count = raw === null ? 1 : Number(raw);
    if (!Number.isInteger(count) || count < 1 || count > MAX_PER_ITEM) {
      return {ok: false, error: `Choose between 1 and ${MAX_PER_ITEM} of each item.`};
    }
    qty[item.handle] = count;

    const rawPack = fields.get(`pack.${item.handle}`);
    const key = typeof rawPack === 'string' ? rawPack : item.defaultVariant;
    const variant = item.variants.find((v) => v.key === key);
    if (!variant) return {ok: false, error: `Choose a size for ${item.title}.`};
    if (!variant.availableForSale) {
      return {ok: false, error: `${item.title}, ${variant.detail}, is sold out.`};
    }
    pack[item.handle] = key;
  }

  const planId = fields.get('plan');
  if (!catalog.plans.some((plan) => plan.id === planId)) {
    return {ok: false, error: 'Choose how often the box arrives.'};
  }

  return {
    ok: true,
    selection: {items: found.map((i) => i.handle), qty, pack, planId: planId as string},
  };
}

/** Writes a selection as form fields or URL params, the inverse of parseBoxSelection. */
export function selectionFields(selection: BoxSelection) {
  const params = new URLSearchParams();
  for (const handle of selection.items) {
    params.append('item', handle);
    params.set(`qty.${handle}`, String(selection.qty?.[handle] ?? 1));
    const key = selection.pack?.[handle];
    if (key) params.set(`pack.${handle}`, key);
  }
  params.set('plan', selection.planId);
  return params;
}

export function toCents(money: Money) {
  return Math.round(Number.parseFloat(money.amount) * 100);
}

/** Prices a validated selection. Returns null if anything went missing. */
export function priceBox(selection: BoxSelection, catalog: Catalog): PricedBox | null {
  const plan = catalog.plans.find((p) => p.id === selection.planId);
  if (!plan || !Array.isArray(selection.items)) return null;

  const lines: BoxLine[] = [];
  for (const item of catalog.items) {
    if (!selection.items.includes(item.handle)) continue;
    const variant = variantOf(item, selection);
    if (!variant || !variant.availableForSale) return null;
    const quantity = quantityOf(selection, item.handle);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_PER_ITEM) return null;
    lines.push({item, variant, quantity});
  }
  if (lines.length === 0 || lines.length !== new Set(selection.items).size) return null;

  const subtotalCents = lines.reduce((sum, l) => sum + toCents(l.variant.price) * l.quantity, 0);
  const discountCents = Math.round((subtotalCents * plan.discountPercent) / 100);
  const totalCents = subtotalCents - discountCents;

  return {
    selection,
    plan,
    lines,
    subtotalCents,
    discountCents,
    totalCents,
    perMonthCents: Math.round((totalCents * 52) / plan.intervalWeeks / 12),
    deliveriesPerYear: deliveriesPerYear(plan.intervalWeeks),
  };
}

/** Deliveries in a 52-week year, rounded to the nearest whole box. */
export function deliveriesPerYear(intervalWeeks: number) {
  return Math.round(52 / intervalWeeks);
}

const usd = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});

export function formatCents(cents: number) {
  return usd.format(cents / 100);
}

/** A short name for a box from what's in it: "Dog box", "Cat box" or "Dog and cat box". */
export function boxName(selection: Pick<BoxSelection, 'items'>, catalog: Catalog) {
  const pets = new Set(
    catalog.items.filter((i) => selection.items.includes(i.handle)).map((i) => i.pet),
  );
  if (pets.size === 2) return 'Dog and cat box';
  if (pets.has('dog')) return 'Dog box';
  if (pets.has('cat')) return 'Cat box';
  return 'Your box';
}

/** An empty box for the customer to fill. */
export function emptySelection(catalog: Catalog): BoxSelection {
  return {items: [], qty: {}, pack: {}, planId: catalog.plans[0]!.id};
}

export type PresetKey = 'small-dog' | 'big-dog' | 'cat';
export const PRESET_KEYS: readonly PresetKey[] = ['small-dog', 'big-dog', 'cat'];

export const PRESETS: Record<PresetKey, {name: string; note: string}> = {
  'small-dog': {name: 'Small dog box', note: 'For dogs up to 10 kg'},
  'big-dog': {name: 'Big dog box', note: 'For dogs over 25 kg'},
  cat: {name: 'Cat box', note: 'A month of litter and care'},
};

/** What goes in each ready-made box: handle, then pack size and how many. */
const PRESET_ITEMS: Record<PresetKey, Record<string, [pack: string, qty: number]>> = {
  'small-dog': {
    'compostable-waste-bags': ['60', 1],
    'oat-aloe-shampoo-refill': ['250', 1],
    'dental-chews': ['s', 1],
  },
  'big-dog': {
    'compostable-waste-bags': ['180', 1],
    'oat-aloe-shampoo-refill': ['500', 1],
    'dental-chews': ['l', 2],
    'paw-balm': ['60', 1],
  },
  cat: {
    'pine-pellet-litter': ['10', 1],
    'compostable-litter-liners': ['30', 1],
    'dental-crunch-treats': ['120', 1],
  },
};

export function isPresetKey(value: unknown): value is PresetKey {
  return PRESET_KEYS.includes(value as PresetKey);
}

/** A ready-made box, which the customer can add as it is or change. */
export function presetSelection(preset: PresetKey, catalog: Catalog): BoxSelection {
  const wanted = PRESET_ITEMS[preset];
  const items = catalog.items.filter((i) => wanted[i.handle]);
  const qty: Record<string, number> = {};
  const pack: Record<string, string> = {};
  for (const item of items) {
    const [key, count] = wanted[item.handle]!;
    qty[item.handle] = count;
    // A live store may name its pack sizes differently; fall back to the default.
    pack[item.handle] = item.variants.some((v) => v.key === key) ? key : item.defaultVariant;
  }
  return {items: items.map((i) => i.handle), qty, pack, planId: catalog.plans[0]!.id};
}

/** The ready-made box this selection matches exactly, ignoring the delivery interval. */
export function matchingPreset(selection: BoxSelection, catalog: Catalog): PresetKey | null {
  return (
    PRESET_KEYS.find((key) => {
      const preset = presetSelection(key, catalog);
      return (
        preset.items.length === selection.items.length &&
        preset.items.every((handle) => {
          const item = catalog.items.find((i) => i.handle === handle)!;
          return (
            quantityOf(selection, handle) === quantityOf(preset, handle) &&
            variantOf(item, selection)?.key === variantOf(item, preset)?.key
          );
        })
      );
    }) ?? null
  );
}

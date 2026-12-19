import type {
  BoxItem,
  BoxVariant,
  Catalog,
  DeliveryPlan,
  DogSize,
  Money,
  Pet,
} from './catalog/types';

/**
 * Box rules shared by the builder (client) and the cart action (server).
 *
 * The server never trusts prices or ids from the browser: it re-reads the
 * selection from form fields, checks every value against the catalog and
 * prices the box itself.
 */

export interface BoxSelection {
  pet: Pet;
  /** Dog size. Always null for cats. */
  size: DogSize | null;
  /** Product handles, in catalog order, no duplicates. */
  items: string[];
  /** How many of each item. A handle that is missing here counts as one. */
  qty?: Record<string, number>;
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

const PETS: readonly Pet[] = ['dog', 'cat'];
const SIZES: readonly DogSize[] = ['s', 'm', 'l'];

export const SIZE_LABELS: Record<DogSize, string> = {
  s: 'Small, up to 10 kg',
  m: 'Medium, 10 to 25 kg',
  l: 'Large, over 25 kg',
};

export const MAX_BOXES_IN_CART = 3;
/** The most of any one item a single box can hold. */
export const MAX_PER_ITEM = 3;

/** How many of an item the selection holds (0 when it isn't in the box). */
export function quantityOf(selection: Pick<BoxSelection, 'items' | 'qty'>, handle: string) {
  if (!selection.items.includes(handle)) return 0;
  return selection.qty?.[handle] ?? 1;
}

const isPet = (v: unknown): v is Pet => PETS.includes(v as Pet);
const isSize = (v: unknown): v is DogSize => SIZES.includes(v as DogSize);

/** Reads a box selection from submitted form fields and validates it. */
export function parseBoxSelection(
  fields: FormData | URLSearchParams,
  catalog: Catalog,
): ParseResult {
  const pet = fields.get('pet');
  if (!isPet(pet)) return {ok: false, error: 'Choose a dog or a cat box.'};

  const rawSize = fields.get('size');
  let size: DogSize | null = null;
  if (pet === 'dog') {
    if (!isSize(rawSize)) return {ok: false, error: 'Choose your dog’s size.'};
    size = rawSize;
  }

  const wanted = new Set(
    fields.getAll('item').filter((v): v is string => typeof v === 'string'),
  );
  const items = catalog.items
    .filter((item) => item.pet === pet && wanted.has(item.handle))
    .map((item) => item.handle);

  // Anything left over is a handle for the other pet or not in the catalog.
  if (items.length !== wanted.size) {
    return {ok: false, error: 'One of the items isn’t available for this box.'};
  }
  if (items.length === 0) {
    return {ok: false, error: 'Pick at least one item for the box.'};
  }

  const qty: Record<string, number> = {};
  for (const handle of items) {
    const raw = fields.get(`qty.${handle}`);
    const count = raw === null ? 1 : Number(raw);
    if (!Number.isInteger(count) || count < 1 || count > MAX_PER_ITEM) {
      return {ok: false, error: `Choose between 1 and ${MAX_PER_ITEM} of each item.`};
    }
    qty[handle] = count;
  }

  const planId = fields.get('plan');
  if (!catalog.plans.some((plan) => plan.id === planId)) {
    return {ok: false, error: 'Choose how often the box arrives.'};
  }

  return {ok: true, selection: {pet, size, items, qty, planId: planId as string}};
}

/** Picks the variant for the selected dog size, or the single variant. */
export function variantFor(item: BoxItem, size: DogSize | null) {
  return (size && item.variants[size]) || item.variants.one || null;
}

export function toCents(money: Money) {
  return Math.round(Number.parseFloat(money.amount) * 100);
}

/** Prices a validated selection. Returns null if anything went missing. */
export function priceBox(
  selection: BoxSelection,
  catalog: Catalog,
): PricedBox | null {
  const plan = catalog.plans.find((p) => p.id === selection.planId);
  if (!plan) return null;

  const lines: BoxLine[] = [];
  for (const handle of selection.items) {
    const item = catalog.items.find(
      (i) => i.handle === handle && i.pet === selection.pet,
    );
    const variant = item && variantFor(item, selection.size);
    if (!item || !variant || !variant.availableForSale) return null;
    const quantity = quantityOf(selection, handle);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_PER_ITEM) return null;
    lines.push({item, variant, quantity});
  }
  if (lines.length === 0) return null;

  const subtotalCents = lines.reduce(
    (sum, l) => sum + toCents(l.variant.price) * l.quantity,
    0,
  );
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

/** A short human name for a box, such as "Medium dog box". */
export function boxName(selection: Pick<BoxSelection, 'pet' | 'size'>) {
  if (selection.pet === 'cat') return 'Cat box';
  const size = {s: 'Small', m: 'Medium', l: 'Large'}[selection.size ?? 'm'];
  return `${size} dog box`;
}

/** An empty box for a pet, for the customer to fill. */
export function emptySelection(pet: Pet, catalog: Catalog): BoxSelection {
  return {pet, size: pet === 'dog' ? 'm' : null, items: [], qty: {}, planId: catalog.plans[0]!.id};
}

export type PresetKey = 'small-dog' | 'big-dog' | 'cat';

/** What goes in each ready-made box: a handle and how many. */
const PRESET_ITEMS: Record<PresetKey, Record<string, number>> = {
  'small-dog': {'compostable-waste-bags': 1, 'dental-chews': 1, 'oat-aloe-shampoo-refill': 1},
  'big-dog': {
    'compostable-waste-bags': 2,
    'oat-aloe-shampoo-refill': 1,
    'dental-chews': 2,
    'paw-balm': 1,
  },
  cat: {'pine-pellet-litter': 2, 'compostable-litter-liners': 1, 'dental-crunch-treats': 1},
};

/** A ready-made box, which the customer can add as it is or change. */
export function presetSelection(preset: PresetKey, catalog: Catalog): BoxSelection {
  const pet: Pet = preset === 'cat' ? 'cat' : 'dog';
  const size: DogSize | null = preset === 'small-dog' ? 's' : preset === 'big-dog' ? 'l' : null;
  const wanted = PRESET_ITEMS[preset];
  const items = catalog.items
    .filter((i) => i.pet === pet && wanted[i.handle])
    .map((i) => i.handle);
  const qty = Object.fromEntries(items.map((h) => [h, wanted[h]!]));
  return {pet, size, items, qty, planId: catalog.plans[0]!.id};
}

/** The ready-made box that fits a pet and dog size, set to that size. */
export function readyMadeFor(pet: Pet, size: DogSize | null, catalog: Catalog): BoxSelection {
  if (pet === 'cat') return presetSelection('cat', catalog);
  const dogSize = size ?? 'm';
  const preset = presetSelection(dogSize === 'l' ? 'big-dog' : 'small-dog', catalog);
  return {...preset, size: dogSize};
}

/** True when the selection holds exactly the ready-made box for its pet and size. */
export function isReadyMade(selection: BoxSelection, catalog: Catalog) {
  const ready = readyMadeFor(selection.pet, selection.size, catalog);
  return (
    ready.items.length === selection.items.length &&
    ready.items.every((h) => quantityOf(selection, h) === quantityOf(ready, h))
  );
}

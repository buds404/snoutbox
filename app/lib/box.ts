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
  planId: string;
}

export interface BoxLine {
  item: BoxItem;
  variant: BoxVariant;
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

  const planId = fields.get('plan');
  if (!catalog.plans.some((plan) => plan.id === planId)) {
    return {ok: false, error: 'Choose how often the box arrives.'};
  }

  return {ok: true, selection: {pet, size, items, planId: planId as string}};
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
    lines.push({item, variant});
  }
  if (lines.length === 0) return null;

  const subtotalCents = lines.reduce((sum, l) => sum + toCents(l.variant.price), 0);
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

/** Starting selections offered in the plans list and used as defaults. */
export function presetSelection(
  preset: 'small-dog' | 'big-dog' | 'cat',
  catalog: Catalog,
): BoxSelection {
  const pet: Pet = preset === 'cat' ? 'cat' : 'dog';
  const size: DogSize | null =
    preset === 'small-dog' ? 's' : preset === 'big-dog' ? 'l' : null;
  return {
    pet,
    size,
    items: catalog.items.filter((i) => i.pet === pet).map((i) => i.handle),
    planId: catalog.plans[0]!.id,
  };
}

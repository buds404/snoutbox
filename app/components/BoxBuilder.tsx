import {useEffect, useState} from 'react';
import {Link, useFetcher, useNavigate} from 'react-router';
import {
  MAX_PER_ITEM,
  PRESETS,
  PRESET_KEYS,
  boxName,
  emptySelection,
  formatCents,
  matchingPreset,
  presetSelection,
  quantityOf,
  toCents,
  variantOf,
  type BoxSelection,
  type PricedBox,
} from '~/lib/box';
import type {BoxItem, Catalog, Pet} from '~/lib/catalog/types';
import {PRODUCT_NOTES} from '~/lib/products';
import type {CartActionData} from '~/routes/cart';
import {AddBoxStatus} from './AddBoxStatus';
import {ProductTile} from './ProductTile';

interface Props {
  catalog: Catalog;
  selection: BoxSelection;
  priced: PricedBox | null;
  onChange: (next: BoxSelection) => void;
  /** Set when editing a box that is already in the cart. */
  editingId?: string | null;
  /** Which products to list first: everything, or one pet's. */
  initialFilter?: Pet | 'all';
}

const FILTERS: {value: Pet | 'all'; label: string}[] = [
  {value: 'all', label: 'All'},
  {value: 'dog', label: 'Dog'},
  {value: 'cat', label: 'Cat'},
];

/**
 * Builds one box from any products, for a dog, a cat or both. A ready-made
 * box is only a starting point. Each item has a pack size and a 1 to 3
 * count, and the price stays in view the whole time (a side panel on wide
 * screens, a bar along the bottom on phones).
 */
export function BoxBuilder({catalog, selection, priced, onChange, editingId, initialFilter = 'all'}: Props) {
  const fetcher = useFetcher<CartActionData>({key: editingId ? `edit-${editingId}` : 'add-box-builder'});
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Pet | 'all'>(initialFilter);
  useEffect(() => setFilter(initialFilter), [initialFilter]);

  const busy = fetcher.state !== 'idle';
  const preset = selection.items.length ? matchingPreset(selection, catalog) : null;
  const count = selection.items.reduce((n, h) => n + quantityOf(selection, h), 0);
  const shown = catalog.items.filter((i) => filter === 'all' || i.pet === filter);
  const hiddenInBox = selection.items.filter((h) => !shown.some((i) => i.handle === h)).length;

  // After saving an edited box, go back to the cart.
  const saved = editingId && fetcher.state === 'idle' && fetcher.data?.ok === true;
  useEffect(() => {
    if (saved) void navigate('/cart');
  }, [saved, navigate]);

  const startFrom = (next: BoxSelection) => onChange({...next, planId: selection.planId});

  const setQuantity = (handle: string, next: number) => {
    const qty = {...selection.qty};
    const wanted = new Set(selection.items);
    if (next <= 0) {
      wanted.delete(handle);
      delete qty[handle];
    } else {
      wanted.add(handle);
      qty[handle] = Math.min(next, MAX_PER_ITEM);
    }
    onChange({
      ...selection,
      items: catalog.items.filter((i) => wanted.has(i.handle)).map((i) => i.handle),
      qty,
    });
  };

  const setPack = (handle: string, key: string) =>
    onChange({...selection, pack: {...selection.pack, [handle]: key}});

  const added = !editingId && fetcher.state === 'idle' && fetcher.data?.ok === true;
  const label = editingId ? (busy ? 'Saving…' : 'Save changes') : busy ? 'Adding…' : 'Add box to cart';
  const submit = (
    <button
      type="submit"
      className="button button-main"
      disabled={!priced || busy}
      aria-busy={busy || undefined}
    >
      {label}
    </button>
  );

  return (
    <fetcher.Form method="post" action="/cart" className="builder">
      <input type="hidden" name="intent" value={editingId ? 'replace' : 'add'} />
      {editingId && <input type="hidden" name="boxId" value={editingId} />}
      <input type="hidden" name="plan" value={selection.planId} />
      {selection.items.map((handle) => (
        <span key={handle} hidden>
          <input type="hidden" name="item" value={handle} />
          <input type="hidden" name={`qty.${handle}`} value={quantityOf(selection, handle)} />
          {selection.pack?.[handle] && (
            <input type="hidden" name={`pack.${handle}`} value={selection.pack[handle]} />
          )}
        </span>
      ))}

      <div className="builder-main">
        <div className="field">
          <p className="field-label" id="start-label">
            Start from
          </p>
          <div className="chip-row" role="group" aria-labelledby="start-label">
            <button
              type="button"
              className="chip"
              aria-pressed={selection.items.length === 0}
              onClick={() => startFrom(emptySelection(catalog))}
            >
              Empty box
            </button>
            {PRESET_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className="chip"
                aria-pressed={preset === key}
                onClick={() => startFrom(presetSelection(key, catalog))}
              >
                {PRESETS[key].name}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <div className="field-head">
            <h2 className="field-label" id="items-label">
              What goes in
            </h2>
            <div className="segmented" role="group" aria-label="Show products for">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  aria-pressed={filter === f.value}
                  onClick={() => setFilter(f.value)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <ul className="pick-list" aria-labelledby="items-label">
            {shown.map((item) => (
              <PickRow
                key={item.handle}
                item={item}
                selection={selection}
                onQuantity={setQuantity}
                onPack={setPack}
              />
            ))}
          </ul>
          {hiddenInBox > 0 && (
            <p className="pick-hidden">
              {hiddenInBox} more {hiddenInBox === 1 ? 'item is' : 'items are'} in your box.{' '}
              <button type="button" className="text-button" onClick={() => setFilter('all')}>
                Show all
              </button>
            </p>
          )}
        </div>

        <fieldset className="field">
          <legend>Deliver every</legend>
          <div className="choice-grid three">
            {catalog.plans.map((plan) => (
              <label key={plan.id} className="choice">
                <input
                  type="radio"
                  name="plan-choice"
                  value={plan.id}
                  checked={selection.planId === plan.id}
                  onChange={() => onChange({...selection, planId: plan.id})}
                />
                <span>
                  <strong>{plan.intervalWeeks} weeks</strong>
                  <small>{plan.discountPercent}% off</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <aside className="summary" aria-label="Your box">
        <h2 className="summary-title">{preset ? PRESETS[preset].name : boxName(selection, catalog)}</h2>
        <div aria-live="polite" className="summary-body">
          {priced ? (
            <>
              <ul className="summary-lines">
                {priced.lines.map(({item, variant, quantity}) => (
                  <li key={item.handle}>
                    <span>
                      {quantity > 1 ? `${quantity} × ` : ''}
                      {item.title}
                      <small>{variant.detail}</small>
                    </span>
                    <span>{formatCents(toCents(variant.price) * quantity)}</span>
                  </li>
                ))}
                <li className="summary-save">
                  <span>Subscription saving</span>
                  <span>−{formatCents(priced.discountCents)}</span>
                </li>
              </ul>
              <p className="summary-total">
                <span>Per box, every {priced.plan.intervalWeeks} weeks</span>
                <strong>{formatCents(priced.totalCents)}</strong>
              </p>
            </>
          ) : (
            <p className="summary-empty">Your box is empty. Add at least one item.</p>
          )}
        </div>
        {submit}
        {editingId && (
          <Link to="/cart" className="text-link summary-cancel">
            Cancel
          </Link>
        )}
        <AddBoxStatus state={fetcher.state} data={editingId ? undefined : fetcher.data} />
        {editingId && fetcher.data?.ok === false && (
          <p className="add-status" role="alert" data-error>
            {fetcher.data.error}
          </p>
        )}
        <p className="fine">Skip or pause any time. Sample prices for a concept store.</p>
      </aside>

      <div className="mobile-bar">
        <p>
          {added ? (
            <Link to="/cart">Added. View cart</Link>
          ) : (
            <span>{count === 0 ? 'Empty box' : `${count} ${count === 1 ? 'item' : 'items'}`}</span>
          )}
          <strong>{priced ? formatCents(priced.totalCents) : '—'}</strong>
        </p>
        {submit}
      </div>
    </fetcher.Form>
  );
}

function PickRow({
  item,
  selection,
  onQuantity,
  onPack,
}: {
  item: BoxItem;
  selection: BoxSelection;
  onQuantity: (handle: string, next: number) => void;
  onPack: (handle: string, key: string) => void;
}) {
  const variant = variantOf(item, selection);
  if (!variant) return null;
  const n = quantityOf(selection, item.handle);
  const packName = `pack-choice-${item.handle}`;

  return (
    <li className="pick" data-in={n > 0 || undefined}>
      <ProductTile item={item} className="pick-img" />
      <div className="pick-text">
        <p className="pick-name">{item.title}</p>
        <p className="pick-meta">
          {variant.detail} · {formatCents(toCents(variant.price))}
        </p>
        <p className="pick-note">{PRODUCT_NOTES[item.art]}</p>
      </div>
      <div className="pick-action">
        {n === 0 ? (
          <button
            type="button"
            className="add-button"
            onClick={() => onQuantity(item.handle, 1)}
            disabled={!variant.availableForSale}
            aria-label={`Add ${item.title}`}
          >
            {variant.availableForSale ? 'Add' : 'Sold out'}
          </button>
        ) : (
          <span className="stepper">
            <button
              type="button"
              onClick={() => onQuantity(item.handle, n - 1)}
              aria-label={n === 1 ? `Remove ${item.title}` : `One fewer ${item.title}`}
            >
              −
            </button>
            <output aria-label={`${n} ${item.title}`}>{n}</output>
            <button
              type="button"
              onClick={() => onQuantity(item.handle, n + 1)}
              disabled={n >= MAX_PER_ITEM}
              aria-label={`One more ${item.title}`}
            >
              +
            </button>
          </span>
        )}
      </div>
      {item.variants.length > 1 && (
        <fieldset className="packs">
          <legend className="visually-hidden">{item.title} size</legend>
          {item.variants.map((v) => (
            <label key={v.key} className="pack">
              <input
                type="radio"
                name={packName}
                value={v.key}
                checked={variant.key === v.key}
                disabled={!v.availableForSale}
                onChange={() => onPack(item.handle, v.key)}
              />
              <span>
                {v.detail}
                <small>{formatCents(toCents(v.price))}</small>
              </span>
            </label>
          ))}
        </fieldset>
      )}
    </li>
  );
}

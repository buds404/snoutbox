import {Link, useFetcher} from 'react-router';
import {
  MAX_PER_ITEM,
  SIZE_LABELS,
  boxName,
  emptySelection,
  formatCents,
  isReadyMade,
  quantityOf,
  readyMadeFor,
  variantFor,
  type BoxSelection,
  type PricedBox,
} from '~/lib/box';
import type {Catalog, DogSize, Pet} from '~/lib/catalog/types';
import {PHOTOS} from '~/lib/photos';
import {PRODUCT_NOTES} from '~/lib/products';
import type {CartActionData} from '~/routes/cart';
import {AddBoxStatus} from './AddBoxStatus';
import {ProductTile} from './ProductTile';

interface Props {
  catalog: Catalog;
  selection: BoxSelection;
  priced: PricedBox | null;
  onChange: (next: BoxSelection) => void;
}

const PETS = [
  {pet: 'dog', label: 'Dog', photo: PHOTOS.dogPick},
  {pet: 'cat', label: 'Cat', photo: PHOTOS.catPick},
] as const;

const SIZE_SHORT: Record<DogSize, string> = {s: 'Small', m: 'Medium', l: 'Large'};
const SIZE_HINT: Record<DogSize, string> = {s: 'Up to 10 kg', m: '10 to 25 kg', l: 'Over 25 kg'};

/**
 * Builds one box: pet and size, items with quantities, delivery interval.
 * The box starts as our pick or empty; the price stays in view the whole
 * time (a side panel on wide screens, a bar along the bottom on phones).
 */
export function BoxBuilder({catalog, selection, priced, onChange}: Props) {
  const fetcher = useFetcher<CartActionData>({key: 'add-box-builder'});
  const items = catalog.items.filter((i) => i.pet === selection.pet);
  const busy = fetcher.state !== 'idle';
  const empty = selection.items.length === 0;
  const readyMade = !empty && isReadyMade(selection, catalog);
  const count = selection.items.reduce((n, h) => n + quantityOf(selection, h), 0);

  const setPet = (pet: Pet) => {
    if (pet === selection.pet) return;
    const next = empty ? emptySelection(pet, catalog) : readyMadeFor(pet, null, catalog);
    onChange({...next, planId: selection.planId});
  };

  const setSize = (size: DogSize) => {
    // Our pick follows the size; a box the customer built keeps its items.
    if (readyMade) onChange({...readyMadeFor('dog', size, catalog), planId: selection.planId});
    else onChange({...selection, size});
  };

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
      items: items.filter((i) => wanted.has(i.handle)).map((i) => i.handle),
      qty,
    });
  };

  const added = fetcher.state === 'idle' && fetcher.data?.ok === true;
  const submit = (
    <button
      type="submit"
      className="button button-main"
      disabled={!priced || busy}
      aria-busy={busy || undefined}
    >
      {busy ? 'Adding…' : 'Add box to cart'}
    </button>
  );

  return (
    <fetcher.Form method="post" action="/cart" className="builder">
      <input type="hidden" name="intent" value="add" />
      <input type="hidden" name="plan" value={selection.planId} />
      {selection.size && <input type="hidden" name="size" value={selection.size} />}
      {selection.items.map((handle) => (
        <span key={handle} hidden>
          <input type="hidden" name="item" value={handle} />
          <input type="hidden" name={`qty.${handle}`} value={quantityOf(selection, handle)} />
        </span>
      ))}

      <div className="builder-main">
        <fieldset className="field">
          <legend>Your pet</legend>
          <div className="pet-toggle">
            {PETS.map(({pet, label, photo}) => (
              <label key={pet} className="pet-option">
                <input
                  type="radio"
                  name="pet"
                  value={pet}
                  checked={selection.pet === pet}
                  onChange={() => setPet(pet)}
                />
                <img src={photo.src} alt="" width={96} height={96} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {selection.pet === 'dog' && (
          <fieldset className="field">
            <legend>Size</legend>
            <div className="choice-grid three">
              {(Object.keys(SIZE_LABELS) as DogSize[]).map((size) => (
                <label key={size} className="choice">
                  <input
                    type="radio"
                    name="size-choice"
                    value={size}
                    checked={selection.size === size}
                    onChange={() => setSize(size)}
                  />
                  <span>
                    <strong>{SIZE_SHORT[size]}</strong>
                    <small>{SIZE_HINT[size]}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="field">
          <legend>What goes in</legend>
          <div className="start-toggle" role="group" aria-label="Start from">
            <button
              type="button"
              aria-pressed={readyMade}
              onClick={() =>
                onChange({...readyMadeFor(selection.pet, selection.size, catalog), planId: selection.planId})
              }
            >
              Our pick
            </button>
            <button
              type="button"
              aria-pressed={empty}
              onClick={() =>
                onChange({
                  ...emptySelection(selection.pet, catalog),
                  size: selection.size,
                  planId: selection.planId,
                })
              }
            >
              Empty box
            </button>
          </div>
          <ul className="pick-list">
            {items.map((item) => {
              const variant = variantFor(item, selection.size);
              if (!variant) return null;
              const n = quantityOf(selection, item.handle);
              return (
                <li key={item.handle} className="pick" data-in={n > 0 || undefined}>
                  <ProductTile item={item} className="pick-img" />
                  <div className="pick-text">
                    <p className="pick-name">{item.title}</p>
                    <p className="pick-meta">
                      {variant.detail} · {formatCents(Math.round(Number(variant.price.amount) * 100))}
                    </p>
                    <p className="pick-note">{PRODUCT_NOTES[item.art]}</p>
                  </div>
                  <div className="pick-action">
                    {n === 0 ? (
                      <button
                        type="button"
                        className="add-button"
                        onClick={() => setQuantity(item.handle, 1)}
                        aria-label={`Add ${item.title}`}
                      >
                        Add
                      </button>
                    ) : (
                      <span className="stepper">
                        <button
                          type="button"
                          onClick={() => setQuantity(item.handle, n - 1)}
                          aria-label={n === 1 ? `Remove ${item.title}` : `One fewer ${item.title}`}
                        >
                          −
                        </button>
                        <output aria-label={`${n} ${item.title}`}>{n}</output>
                        <button
                          type="button"
                          onClick={() => setQuantity(item.handle, n + 1)}
                          disabled={n >= MAX_PER_ITEM}
                          aria-label={`One more ${item.title}`}
                        >
                          +
                        </button>
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </fieldset>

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
        <h2 className="summary-title">{boxName(selection)}</h2>
        <div aria-live="polite" className="summary-body">
          {priced ? (
            <>
              <ul className="summary-lines">
                {priced.lines.map(({item, variant, quantity}) => (
                  <li key={item.handle}>
                    <span>
                      {quantity > 1 ? `${quantity} × ` : ''}
                      {item.title}
                    </span>
                    <span>{formatCents(Math.round(Number(variant.price.amount) * 100) * quantity)}</span>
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
        <AddBoxStatus state={fetcher.state} data={fetcher.data} />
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

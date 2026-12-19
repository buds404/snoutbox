import {useFetcher} from 'react-router';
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
import type {CartActionData} from '~/routes/cart';
import {AddBoxStatus} from './AddBoxStatus';
import {Photo} from './Photo';

interface Props {
  catalog: Catalog;
  selection: BoxSelection;
  priced: PricedBox | null;
  onChange: (next: BoxSelection) => void;
}

const PET_PICKS = [
  {pet: 'dog', label: 'Dog', photo: PHOTOS.dogPick},
  {pet: 'cat', label: 'Cat', photo: PHOTOS.catPick},
] as const;

/**
 * The box builder: who it's for, what goes in, how often. The box can start
 * as our ready-made pick or empty, and every item can be added, removed or
 * doubled up. The summary beside it keeps the price in view.
 */
export function BoxBuilder({catalog, selection, priced, onChange}: Props) {
  const fetcher = useFetcher<CartActionData>({key: 'add-box-builder'});
  const petItems = catalog.items.filter((i) => i.pet === selection.pet);
  const busy = fetcher.state !== 'idle';
  const readyMade = selection.items.length > 0 && isReadyMade(selection, catalog);
  const empty = selection.items.length === 0;

  const setPet = (pet: Pet) => {
    if (pet === selection.pet) return;
    const next = empty ? emptySelection(pet, catalog) : readyMadeFor(pet, null, catalog);
    onChange({...next, planId: selection.planId});
  };

  const setSize = (size: DogSize) => {
    // A ready-made box follows the size; a box the customer built keeps its items.
    if (readyMade) onChange({...readyMadeFor('dog', size, catalog), planId: selection.planId});
    else onChange({...selection, size});
  };

  const setQuantity = (handle: string, count: number) => {
    const qty = {...selection.qty};
    const wanted = new Set(selection.items);
    if (count <= 0) {
      wanted.delete(handle);
      delete qty[handle];
    } else {
      wanted.add(handle);
      qty[handle] = Math.min(count, MAX_PER_ITEM);
    }
    onChange({
      ...selection,
      items: petItems.filter((i) => wanted.has(i.handle)).map((i) => i.handle),
      qty,
    });
  };

  return (
    <fetcher.Form method="post" action="/cart" className="builder">
      <input type="hidden" name="intent" value="add" />

      <div className="steps">
        <fieldset className="step">
          <legend>
            <span className="step-n" aria-hidden="true">1</span> Who is it for?
          </legend>
          <div className="pet-picks">
            {PET_PICKS.map(({pet, label, photo}) => (
              <label key={pet} className="pet-pick">
                <input
                  type="radio"
                  name="pet"
                  value={pet}
                  checked={selection.pet === pet}
                  onChange={() => setPet(pet)}
                />
                <Photo photo={photo} />
                <span className="pet-pick-label">{label}</span>
              </label>
            ))}
          </div>
          {selection.pet === 'dog' && (
            <div className="sizes" role="group" aria-labelledby="size-label">
              <span id="size-label">Size</span>
              {(Object.keys(SIZE_LABELS) as DogSize[]).map((size) => (
                <label key={size} className="seg">
                  <input
                    type="radio"
                    name="size"
                    value={size}
                    checked={selection.size === size}
                    onChange={() => setSize(size)}
                  />
                  <span>{SIZE_LABELS[size]}</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <fieldset className="step">
          <legend>
            <span className="step-n" aria-hidden="true">2</span> What goes in?
          </legend>
          <div className="start-from" role="group" aria-label="Start from">
            <button
              type="button"
              className="seg-button"
              aria-pressed={readyMade}
              onClick={() =>
                onChange({
                  ...readyMadeFor(selection.pet, selection.size, catalog),
                  planId: selection.planId,
                })
              }
            >
              Start from our pick
            </button>
            <button
              type="button"
              className="seg-button"
              aria-pressed={empty}
              onClick={() =>
                onChange({...emptySelection(selection.pet, catalog), size: selection.size, planId: selection.planId})
              }
            >
              Start with an empty box
            </button>
            <span className="start-note">
              {readyMade
                ? 'Our pick is in. Change anything you like.'
                : empty
                  ? 'Add what your pet needs.'
                  : 'Your own box.'}
            </span>
          </div>
          <ul className="items">
            {petItems.map((item) => {
              const variant = variantFor(item, selection.size);
              if (!variant) return null;
              const count = quantityOf(selection, item.handle);
              const unit = Math.round(Number(variant.price.amount) * 100);
              return (
                <li key={item.handle} className="item" data-in={count > 0 || undefined}>
                  {count > 0 && (
                    <>
                      <input type="hidden" name="item" value={item.handle} />
                      <input type="hidden" name={`qty.${item.handle}`} value={count} />
                    </>
                  )}
                  <span className="item-text">
                    <span className="item-title">{item.title}</span>
                    <span className="item-detail">
                      {variant.detail}. {item.detail}.
                    </span>
                  </span>
                  <span className="item-price">{formatCents(unit)}</span>
                  {count === 0 ? (
                    <button
                      type="button"
                      className="add-item"
                      onClick={() => setQuantity(item.handle, 1)}
                      aria-label={`Add ${item.title}`}
                    >
                      Add
                    </button>
                  ) : (
                    <span className="stepper">
                      <button
                        type="button"
                        onClick={() => setQuantity(item.handle, count - 1)}
                        aria-label={count === 1 ? `Remove ${item.title}` : `One fewer ${item.title}`}
                      >
                        −
                      </button>
                      <output aria-label={`${count} ${item.title}`}>{count}</output>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.handle, count + 1)}
                        disabled={count >= MAX_PER_ITEM}
                        aria-label={`One more ${item.title}`}
                      >
                        +
                      </button>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="sample-note">Up to {MAX_PER_ITEM} of each item per box.</p>
        </fieldset>

        <fieldset className="step">
          <legend>
            <span className="step-n" aria-hidden="true">3</span> How often?
          </legend>
          <div className="plans">
            {catalog.plans.map((plan) => (
              <label key={plan.id} className="seg">
                <input
                  type="radio"
                  name="plan"
                  value={plan.id}
                  checked={selection.planId === plan.id}
                  onChange={() => onChange({...selection, planId: plan.id})}
                />
                <span>{plan.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <aside className="summary" aria-label="Your box">
        <p className="summary-kicker">{readyMade ? 'Our pick' : 'Your box'}</p>
        <p className="summary-name">{boxName(selection)}</p>
        <div aria-live="polite">
          {priced ? (
            <>
              <ul className="summary-lines">
                {priced.lines.map(({item, quantity}) => (
                  <li key={item.handle}>
                    {quantity > 1 ? `${quantity} × ` : ''}
                    {item.title}
                  </li>
                ))}
              </ul>
              <p className="summary-plan">{priced.plan.name}. Skip or pause whenever you like.</p>
              <p className="summary-price">
                <strong>{formatCents(priced.totalCents)}</strong>
                <s aria-label={`was ${formatCents(priced.subtotalCents)}`}>
                  {formatCents(priced.subtotalCents)}
                </s>
                <span>per box</span>
              </p>
              <p className="summary-save">
                Includes {priced.plan.discountPercent}% off for subscribing. About{' '}
                {formatCents(priced.perMonthCents)} a month.
              </p>
            </>
          ) : (
            <p className="summary-empty">Your box is empty. Add at least one item.</p>
          )}
        </div>
        <button
          type="submit"
          className="button button-main"
          disabled={!priced || busy}
          aria-busy={busy || undefined}
        >
          {busy ? 'Adding…' : 'Add box to cart'}
        </button>
        <AddBoxStatus state={fetcher.state} data={fetcher.data} />
        <p className="sample-note">Sample prices for a concept store.</p>
      </aside>
    </fetcher.Form>
  );
}

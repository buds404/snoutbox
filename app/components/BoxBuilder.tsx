import {useFetcher} from 'react-router';
import {
  SIZE_LABELS,
  boxName,
  formatCents,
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
 * The box builder: who it's for, what goes in, how often. A plain form that
 * posts to /cart, so it works before JavaScript loads; with JavaScript the
 * summary updates as you choose.
 */
export function BoxBuilder({catalog, selection, priced, onChange}: Props) {
  const fetcher = useFetcher<CartActionData>({key: 'add-box-builder'});
  const petItems = catalog.items.filter((i) => i.pet === selection.pet);
  const busy = fetcher.state !== 'idle';

  const setPet = (pet: Pet) => {
    if (pet === selection.pet) return;
    onChange({
      ...selection,
      pet,
      size: pet === 'dog' ? (selection.size ?? 'm') : null,
      items: catalog.items.filter((i) => i.pet === pet).map((i) => i.handle),
    });
  };

  const toggleItem = (handle: string, on: boolean) => {
    const wanted = new Set(selection.items);
    if (on) wanted.add(handle);
    else wanted.delete(handle);
    onChange({
      ...selection,
      items: petItems.filter((i) => wanted.has(i.handle)).map((i) => i.handle),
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
                    onChange={() => onChange({...selection, size})}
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
          <div className="items">
            {petItems.map((item) => {
              const variant = variantFor(item, selection.size);
              if (!variant) return null;
              return (
                <label key={item.handle} className="item">
                  <input
                    type="checkbox"
                    name="item"
                    value={item.handle}
                    checked={selection.items.includes(item.handle)}
                    onChange={(e) => toggleItem(item.handle, e.currentTarget.checked)}
                  />
                  <span className="tick" aria-hidden="true">
                    <svg viewBox="0 0 20 20">
                      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
                    </svg>
                  </span>
                  <span className="item-text">
                    <span className="item-title">{item.title}</span>
                    <span className="item-detail">
                      {variant.detail}. {item.detail}.
                    </span>
                  </span>
                  <span className="item-price">
                    {formatCents(Math.round(Number(variant.price.amount) * 100))}
                  </span>
                </label>
              );
            })}
          </div>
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
        <p className="summary-kicker">Your box</p>
        <p className="summary-name">{boxName(selection)}</p>
        <div aria-live="polite">
          {priced ? (
            <>
              <ul className="summary-lines">
                {priced.lines.map(({item}) => (
                  <li key={item.handle}>{item.title}</li>
                ))}
              </ul>
              <p className="summary-plan">
                {priced.plan.name}. Skip or pause whenever you like.
              </p>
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
            <p className="summary-empty">Your box is empty. Tick at least one item.</p>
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

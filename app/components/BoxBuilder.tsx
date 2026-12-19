import {useFetcher} from 'react-router';
import {SIZE_LABELS, boxName, formatCents, variantFor, type BoxSelection, type PricedBox} from '~/lib/box';
import type {Catalog, DogSize, Pet} from '~/lib/catalog/types';
import type {CartActionData} from '~/routes/cart';
import {AddBoxStatus} from './AddBoxStatus';
import {BoxScene, ItemShape, Rosette} from './art';

interface Props {
  catalog: Catalog;
  selection: BoxSelection;
  priced: PricedBox | null;
  onChange: (next: BoxSelection) => void;
}

/**
 * The box builder. A plain form that posts to /cart, so it still works
 * before JavaScript loads; with JavaScript the preview and total update live.
 */
export function BoxBuilder({catalog, selection, priced, onChange}: Props) {
  const fetcher = useFetcher<CartActionData>({key: 'add-box-builder'});
  const petItems = catalog.items.filter((i) => i.pet === selection.pet);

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

  const empty = selection.items.length === 0;

  return (
    <fetcher.Form method="post" action="/cart" className="builder">
      <input type="hidden" name="intent" value="add" />

      <div className="builder-controls">
        <fieldset className="choice-row">
          <legend>Who is it for?</legend>
          {(['dog', 'cat'] as const).map((pet) => (
            <label key={pet} className="pill">
              <input
                type="radio"
                name="pet"
                value={pet}
                checked={selection.pet === pet}
                onChange={() => setPet(pet)}
              />
              <span>{pet === 'dog' ? 'Dog' : 'Cat'}</span>
            </label>
          ))}
        </fieldset>

        {selection.pet === 'dog' && (
          <fieldset className="choice-row">
            <legend>How big is your dog?</legend>
            {(Object.keys(SIZE_LABELS) as DogSize[]).map((size) => (
              <label key={size} className="pill">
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
          </fieldset>
        )}

        <fieldset className="item-list">
          <legend>What goes in the box?</legend>
          {petItems.map((item) => {
            const variant = variantFor(item, selection.size);
            if (!variant) return null;
            return (
              <label key={item.handle} className="item-option">
                <input
                  type="checkbox"
                  name="item"
                  value={item.handle}
                  checked={selection.items.includes(item.handle)}
                  onChange={(e) => toggleItem(item.handle, e.currentTarget.checked)}
                />
                <svg viewBox="0 0 20 20" aria-hidden="true" className="item-check">
                  <path d="M4 10.5l4 4 8-9" />
                </svg>
                <svg viewBox="0 0 100 130" aria-hidden="true" className="item-thumb">
                  <ItemShape art={item.art} />
                </svg>
                <span className="item-text">
                  <span className="item-title">{item.title}</span>
                  <span className="item-detail">{variant.detail}</span>
                </span>
                <span className="item-price">{formatCents(Math.round(Number(variant.price.amount) * 100))}</span>
              </label>
            );
          })}
        </fieldset>

        <fieldset className="choice-row">
          <legend>How often?</legend>
          {catalog.plans.map((plan) => (
            <label key={plan.id} className="pill">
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
        </fieldset>
      </div>

      <div className="builder-preview">
        <div className="preview-stage">
          <BoxScene
            label={`Preview of your box with ${selection.items.length} of ${petItems.length} items`}
            slots={petItems.map((item) => ({
              key: item.handle,
              art: item.art,
              shown: selection.items.includes(item.handle),
            }))}
          />
          <Rosette
            key={`${selection.pet}-${selection.size}-${selection.planId}-${selection.items.length}`}
            className="preview-rosette"
            pet={selection.pet}
            price={priced ? formatCents(priced.totalCents) : '—'}
            tails={[boxName(selection).replace(' box', ''), priced ? priced.plan.name : 'Pick items']}
          />
        </div>

        <div className="summary" aria-live="polite">
          {priced ? (
            <p>
              <strong>
                {boxName(selection)}, {formatCents(priced.totalCents)} per box.
              </strong>{' '}
              Arrives {priced.plan.name.toLowerCase()}, about {formatCents(priced.perMonthCents)} a
              month. The price includes {priced.plan.discountPercent}% off for subscribing.
            </p>
          ) : (
            <p>
              <strong>Your box is empty.</strong> Tick at least one item.
            </p>
          )}
          <p className="sample-note">Sample prices for a concept store.</p>
        </div>

        <button
          type="submit"
          className="ribbon-button"
          disabled={empty || fetcher.state !== 'idle'}
          aria-busy={fetcher.state !== 'idle' || undefined}
        >
          {fetcher.state !== 'idle' ? 'Adding…' : 'Add box to cart'}
        </button>
        <AddBoxStatus state={fetcher.state} data={fetcher.data} />
      </div>
    </fetcher.Form>
  );
}

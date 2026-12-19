import {useEffect, useMemo, useRef, useState} from 'react';
import {useFetcher} from 'react-router';
import type {Route} from './+types/_index';
import {
  formatCents,
  parseBoxSelection,
  presetSelection,
  priceBox,
  readyMadeFor,
  type BoxSelection,
  type PresetKey,
} from '~/lib/box';
import {AddBoxStatus} from '~/components/AddBoxStatus';
import type {CartActionData} from '~/routes/cart';
import {getCatalog} from '~/lib/catalog';
import type {Catalog, Pet} from '~/lib/catalog/types';
import {PHOTOS, type Photo as PhotoData} from '~/lib/photos';
import {BoxBuilder} from '~/components/BoxBuilder';
import {Photo} from '~/components/Photo';

export const meta: Route.MetaFunction = () => [
  {title: 'Snoutbox · Everyday pet care, in one box'},
  {
    name: 'description',
    content:
      'Waste bags, shampoo refills, chews and litter for your dog or cat. Take a ready-made box or build your own, delivered every 4, 6 or 8 weeks.',
  },
];

export async function loader({context, request}: Route.LoaderArgs) {
  const catalog = await getCatalog(context.env, context.storefront);
  const params = new URL(request.url).searchParams;
  const fromUrl = params.has('plan') ? parseBoxSelection(params, catalog) : null;
  const petOnly = params.get('pet') === 'cat' ? 'cat' : 'dog';
  return {
    catalog,
    initial: fromUrl?.ok ? fromUrl.selection : starterFor(petOnly, catalog),
  };
}

/** The builder starts from our pick for the pet: a medium dog, or a cat. */
function starterFor(pet: Pet, catalog: Catalog): BoxSelection {
  return readyMadeFor(pet, pet === 'dog' ? 'm' : null, catalog);
}

function toParams(selection: BoxSelection) {
  const params = new URLSearchParams({pet: selection.pet, plan: selection.planId});
  if (selection.size) params.set('size', selection.size);
  for (const item of selection.items) {
    params.append('item', item);
    const count = selection.qty?.[item] ?? 1;
    if (count > 1) params.set(`qty.${item}`, String(count));
  }
  return params;
}

const READY_MADE: {key: PresetKey; name: string; note: string; photo: PhotoData}[] = [
  {key: 'small-dog', name: 'Small dog box', note: 'For dogs up to 10 kg', photo: PHOTOS.dogPick},
  {key: 'big-dog', name: 'Large dog box', note: 'For dogs over 25 kg', photo: PHOTOS.dogDoor},
  {key: 'cat', name: 'Cat box', note: 'Two sacks of litter a box', photo: PHOTOS.catDoor},
];

export default function Home({loaderData}: Route.ComponentProps) {
  const {catalog} = loaderData;
  const [selection, setSelection] = useState<BoxSelection>(loaderData.initial);
  const priced = useMemo(() => priceBox(selection, catalog), [selection, catalog]);
  const buildHeading = useRef<HTMLHeadingElement>(null);

  // Keep the choice in the address so a refresh or a shared link restores it.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const url = new URL(window.location.href);
    url.search = toParams(selection).toString();
    window.history.replaceState(window.history.state, '', url);
  }, [selection]);

  const openBuilder = (next: BoxSelection) => {
    setSelection(next);
    document.getElementById('build')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
    buildHeading.current?.focus({preventScroll: true});
  };
  const startWith = (pet: Pet) => (event: React.MouseEvent) => {
    event.preventDefault();
    openBuilder(starterFor(pet, catalog));
  };

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <Photo photo={PHOTOS.together} className="hero-photo" eager />
        <div className="hero-copy wrap">
          <h1 id="hero-title">Everyday pet care, in one box</h1>
          <p>
            Waste bags, shampoo refills, chews and litter for your dog or cat. Take our
            ready-made box or build your own, and it arrives every 4, 6 or 8 weeks.
          </p>
          <div className="actions">
            <a className="button button-main" href="/?pet=dog#build" onClick={startWith('dog')}>
              Build a dog box
            </a>
            <a className="button button-light" href="/?pet=cat#build" onClick={startWith('cat')}>
              Build a cat box
            </a>
          </div>
        </div>
      </section>

      <div className="strip">
        <ul className="wrap">
          <li>10% off every box</li>
          <li>Skip or pause any time</li>
          <li>Refills instead of new bottles</li>
        </ul>
      </div>

      <section className="ready wrap" id="how" aria-labelledby="ready-title">
        <div className="ready-head">
          <h2 id="ready-title">Start with a ready-made box</h2>
          <p>
            Add one as it is, or open it in the builder and change anything: swap items, add
            more of what runs out first, or build your own from an empty box.
          </p>
        </div>
        <div className="ready-grid">
          {READY_MADE.map((preset) => (
            <ReadyMadeCard
              key={preset.key}
              name={preset.name}
              note={preset.note}
              photo={preset.photo}
              selection={presetSelection(preset.key, catalog)}
              catalog={catalog}
              onCustomise={(next) => openBuilder(next)}
            />
          ))}
        </div>
        <p className="sample-note">
          Prices are per box every 4 weeks, with 10% off for subscribing. Sample prices for a
          concept store.
        </p>
      </section>

      <section className="build" id="build" aria-labelledby="build-title">
        <div className="wrap">
          <h2 id="build-title" tabIndex={-1} ref={buildHeading}>
            Build your box
          </h2>
          <BoxBuilder
            catalog={catalog}
            selection={selection}
            priced={priced}
            onChange={setSelection}
          />
        </div>
      </section>

      <section className="refill wrap" aria-labelledby="refill-title">
        <Photo photo={PHOTOS.dogRest} className="refill-photo" />
        <div className="refill-text">
          <h2 id="refill-title">The bottle comes once. After that, refills.</h2>
          <p>
            Your first box brings an aluminium bottle. Later boxes bring a pouch that you pour
            into it. Put the empty pouch in your next box and we take it back.
          </p>
          <p>
            Waste bags are plant-based and compost at home, and the box itself is recycled
            cardboard with paper tape.
          </p>
        </div>
      </section>

      <section className="faq wrap" id="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Questions</h2>
        <div className="faq-list">
          <details>
            <summary>Can I skip a delivery?</summary>
            <p>Yes. Skip, pause or change the box up to two days before it ships.</p>
          </details>
          <details>
            <summary>What if my pet won’t touch something?</summary>
            <p>Untick it in the builder and it won’t come again.</p>
          </details>
          <details>
            <summary>Do you send medicine or flea treatments?</summary>
            <p>
              No. Medicine, flea and tick treatments and prescription food need your vet, so
              they stay out of the box.
            </p>
          </details>
          <details>
            <summary>Can I order a dog box and a cat box?</summary>
            <p>Yes. Build one, add it to the cart, then build the other. Up to three boxes.</p>
          </details>
          <details>
            <summary>Do you deliver to me?</summary>
            <p>Not yet. Snoutbox is a concept store, so nothing ships.</p>
          </details>
        </div>
      </section>

      <section className="closing" aria-labelledby="closing-title">
        <Photo photo={PHOTOS.kittens} className="closing-photo" />
        <div className="closing-copy wrap">
          <h2 id="closing-title">Less shopping for the small stuff</h2>
          <a className="button button-light" href="#build">
            Build your box
          </a>
        </div>
      </section>
    </>
  );
}

function ReadyMadeCard({
  name,
  note,
  photo,
  selection,
  catalog,
  onCustomise,
}: {
  name: string;
  note: string;
  photo: PhotoData;
  selection: BoxSelection;
  catalog: Catalog;
  onCustomise: (selection: BoxSelection) => void;
}) {
  const fetcher = useFetcher<CartActionData>({key: `add-${name}`});
  const priced = priceBox(selection, catalog);
  const busy = fetcher.state !== 'idle';
  if (!priced) return null;
  return (
    <article className="ready-card">
      <Photo photo={photo} className="ready-photo" />
      <div className="ready-body">
        <h3>{name}</h3>
        <p className="ready-note">{note}</p>
        <ul>
          {priced.lines.map(({item, quantity}) => (
            <li key={item.handle}>
              {quantity > 1 ? `${quantity} × ` : ''}
              {item.title}
            </li>
          ))}
        </ul>
        <p className="ready-price">
          <strong>{formatCents(priced.totalCents)}</strong>
          <s aria-label={`was ${formatCents(priced.subtotalCents)}`}>
            {formatCents(priced.subtotalCents)}
          </s>
        </p>
        <fetcher.Form method="post" action="/cart" className="ready-actions">
          <input type="hidden" name="intent" value="add" />
          <input type="hidden" name="pet" value={selection.pet} />
          {selection.size && <input type="hidden" name="size" value={selection.size} />}
          {selection.items.map((handle) => (
            <span key={handle} hidden>
              <input type="hidden" name="item" value={handle} />
              <input type="hidden" name={`qty.${handle}`} value={selection.qty?.[handle] ?? 1} />
            </span>
          ))}
          <input type="hidden" name="plan" value={selection.planId} />
          <button
            type="submit"
            className="button button-main"
            disabled={busy}
            aria-busy={busy || undefined}
          >
            {busy ? 'Adding…' : 'Add to cart'}
          </button>
          <button type="button" className="button button-outline" onClick={() => onCustomise(selection)}>
            Customise
          </button>
        </fetcher.Form>
        <AddBoxStatus state={fetcher.state} data={fetcher.data} />
      </div>
    </article>
  );
}

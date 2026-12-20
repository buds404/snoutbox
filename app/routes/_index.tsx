import {Link, useFetcher} from 'react-router';
import type {Route} from './+types/_index';
import {
  formatCents,
  presetSelection,
  priceBox,
  type BoxSelection,
  type PresetKey,
} from '~/lib/box';
import {getCatalog} from '~/lib/catalog';
import type {BoxItem, Catalog, Pet} from '~/lib/catalog/types';
import {PHOTOS} from '~/lib/photos';
import {BOX_IMAGE, PRODUCT_NOTES} from '~/lib/products';
import {AddBoxStatus} from '~/components/AddBoxStatus';
import {Photo} from '~/components/Photo';
import {ProductTile} from '~/components/ProductTile';
import type {CartActionData} from '~/routes/cart';

export const meta: Route.MetaFunction = () => [
  {title: 'Snoutbox · Pet care that arrives before you run out'},
  {
    name: 'description',
    content:
      'Waste bags, shampoo refills, chews and litter for your dog or cat, delivered every 4, 6 or 8 weeks. 10% off every box.',
  },
];

export async function loader({context}: Route.LoaderArgs) {
  return {catalog: await getCatalog(context.env, context.storefront)};
}

const READY_MADE: {key: PresetKey; name: string; note: string}[] = [
  {key: 'small-dog', name: 'Small dog box', note: 'Dogs up to 10 kg'},
  {key: 'big-dog', name: 'Large dog box', note: 'Dogs over 25 kg'},
  {key: 'cat', name: 'Cat box', note: 'Two sacks of litter'},
];

export default function Home({loaderData}: Route.ComponentProps) {
  const {catalog} = loaderData;
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <img
          className="hero-photo"
          src={BOX_IMAGE.src}
          alt={BOX_IMAGE.alt}
          width={BOX_IMAGE.width}
          height={BOX_IMAGE.height}
          fetchPriority="high"
        />
        <div className="hero-panel">
          <h1 id="hero-title">Pet care that arrives before you run out</h1>
          <p>
            Waste bags, shampoo refills, chews and litter for your dog or cat. Pick what goes in,
            and we send it every 4, 6 or 8 weeks.
          </p>
          <div className="hero-actions">
            <Link className="button button-main" to="/build?pet=dog">
              Build a dog box
            </Link>
            <Link className="button button-line" to="/build?pet=cat">
              Build a cat box
            </Link>
          </div>
        </div>
      </section>

      <section className="pets page-pad" aria-label="Shop by pet">
        <Link className="pet-door" to="/build?pet=dog">
          <Photo photo={PHOTOS.dogDoor} />
          <span>
            Dog box <Arrow />
          </span>
        </Link>
        <Link className="pet-door" to="/build?pet=cat">
          <Photo photo={PHOTOS.catDoor} />
          <span>
            Cat box <Arrow />
          </span>
        </Link>
      </section>

      <ProductRow title="For dogs" pet="dog" catalog={catalog} />
      <ProductRow title="For cats" pet="cat" catalog={catalog} />

      <section className="how page-pad" id="how" aria-labelledby="how-title">
        <h2 id="how-title">How it works</h2>
        <ol>
          <li>
            <strong>Choose what goes in</strong>
            <span>Start from our pick or an empty box, and take up to 3 of anything.</span>
          </li>
          <li>
            <strong>Pick how often</strong>
            <span>Every 4, 6 or 8 weeks, with 10% off each box.</span>
          </li>
          <li>
            <strong>Change it any time</strong>
            <span>Skip, pause or swap items up to two days before it ships.</span>
          </li>
        </ol>
      </section>

      <section className="ready page-pad" aria-labelledby="ready-title">
        <div className="section-head">
          <h2 id="ready-title">Ready-made boxes</h2>
          <p>Add one as it is, or change it to suit your pet.</p>
        </div>
        <ul className="ready-list">
          {READY_MADE.map((preset) => (
            <ReadyMade
              key={preset.key}
              presetKey={preset.key}
              name={preset.name}
              note={preset.note}
              selection={presetSelection(preset.key, catalog)}
              catalog={catalog}
            />
          ))}
        </ul>
      </section>

      <section className="faq page-pad" id="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">FAQ</h2>
        <div>
          <details>
            <summary>Can I skip a delivery?</summary>
            <p>Yes. Skip, pause or change the box up to two days before it ships.</p>
          </details>
          <details>
            <summary>Can I order for a dog and a cat?</summary>
            <p>Yes. Add a dog box and a cat box to the same cart, up to three boxes.</p>
          </details>
          <details>
            <summary>Do you send medicine or flea treatments?</summary>
            <p>No. Those need your vet, so they stay out of the box.</p>
          </details>
          <details>
            <summary>Do you deliver to me?</summary>
            <p>Not yet. Snoutbox is a concept store, so nothing ships.</p>
          </details>
        </div>
      </section>
    </>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="arrow">
      <path d="M4 10h11M11 6l4 4-4 4" />
    </svg>
  );
}

function fromPrice(item: BoxItem) {
  const cents = Object.values(item.variants).map((v) => Math.round(Number(v!.price.amount) * 100));
  const low = Math.min(...cents);
  return cents.length > 1 ? `From ${formatCents(low)}` : formatCents(low);
}

function ProductRow({title, pet, catalog}: {title: string; pet: Pet; catalog: Catalog}) {
  const items = catalog.items.filter((i) => i.pet === pet);
  return (
    <section className="products page-pad" aria-labelledby={`products-${pet}`}>
      <div className="section-head">
        <h2 id={`products-${pet}`}>{title}</h2>
        <Link to={`/build?pet=${pet}`} className="text-link">
          Build a {pet} box
        </Link>
      </div>
      <ul className="product-row">
        {items.map((item) => (
          <li key={item.handle} className="product-card">
            <Link to={`/build?pet=${pet}`} aria-label={`${item.title}, ${fromPrice(item)}. Add it to a ${pet} box`}>
              <ProductTile item={item} />
              <span className="product-name">{item.title}</span>
              <span className="product-price">{fromPrice(item)}</span>
              <span className="product-note">{PRODUCT_NOTES[item.art]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ReadyMade({
  presetKey,
  name,
  note,
  selection,
  catalog,
}: {
  presetKey: PresetKey;
  name: string;
  note: string;
  selection: BoxSelection;
  catalog: Catalog;
}) {
  const fetcher = useFetcher<CartActionData>({key: `add-${presetKey}`});
  const priced = priceBox(selection, catalog);
  const busy = fetcher.state !== 'idle';
  if (!priced) return null;
  return (
    <li className="ready-card">
      <div className="ready-top">
        <h3>{name}</h3>
        <p className="muted">{note}</p>
      </div>
      <ul className="ready-items">
        {priced.lines.map(({item, variant, quantity}) => (
          <li key={item.handle}>
            <ProductTile item={item} className="mini" />
            <span>
              {quantity > 1 ? `${quantity} × ` : ''}
              {item.title}
              <small>{variant.detail}</small>
            </span>
          </li>
        ))}
      </ul>
      <p className="ready-price">
        <strong>{formatCents(priced.totalCents)}</strong>
        <s aria-label={`was ${formatCents(priced.subtotalCents)}`}>{formatCents(priced.subtotalCents)}</s>
        <span className="muted">every 4 weeks</span>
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
        <button type="submit" className="button button-main" disabled={busy} aria-busy={busy || undefined}>
          {busy ? 'Adding…' : 'Add to cart'}
        </button>
        <Link className="button button-line" to={`/build?preset=${presetKey}`}>
          Customise
        </Link>
      </fetcher.Form>
      <AddBoxStatus state={fetcher.state} data={fetcher.data} />
    </li>
  );
}

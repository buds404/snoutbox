import {Link, useFetcher} from 'react-router';
import type {Route} from './+types/_index';
import {
  PRESETS,
  PRESET_KEYS,
  formatCents,
  presetSelection,
  priceBox,
  selectionFields,
  toCents,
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
      'Waste bags, shampoo refills, chews and litter for your dog, your cat or both, delivered every 4, 6 or 8 weeks. 10% off every box.',
  },
];

export async function loader({context}: Route.LoaderArgs) {
  return {catalog: await getCatalog(context.env, context.storefront)};
}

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
            Waste bags, shampoo refills, chews and litter for your dog, your cat or both. Pick
            what goes in and the sizes, and we send it every 4, 6 or 8 weeks.
          </p>
          <div className="hero-actions">
            <Link className="button button-main" to="/build">
              Build your box
            </Link>
            <Link className="button button-line" to="/products">
              See the products
            </Link>
          </div>
        </div>
      </section>

      <section className="pets page-pad" aria-label="Shop by pet">
        <Link className="pet-door" to="/products?pet=dog">
          <Photo photo={PHOTOS.dogDoor} />
          <span>
            For dogs <Arrow />
          </span>
        </Link>
        <Link className="pet-door" to="/products?pet=cat">
          <Photo photo={PHOTOS.catDoor} />
          <span>
            For cats <Arrow />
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
            <span>Mix dog and cat care in one box. Pick a size for each and take up to 3.</span>
          </li>
          <li>
            <strong>Pick how often</strong>
            <span>Every 4, 6 or 8 weeks, with 10% off each box.</span>
          </li>
          <li>
            <strong>Change it any time</strong>
            <span>Edit the box from your cart, or skip and pause before it ships.</span>
          </li>
        </ol>
      </section>

      <section className="ready page-pad" aria-labelledby="ready-title">
        <div className="section-head">
          <h2 id="ready-title">Want a head start?</h2>
          <p>Three ready-made boxes. Add one as it is or change anything in it.</p>
        </div>
        <ul className="ready-list">
          {PRESET_KEYS.map((key) => (
            <ReadyMade key={key} presetKey={key} catalog={catalog} />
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
            <p>Yes. Put both in one box, or add separate boxes, up to three in a cart.</p>
          </details>
          <details>
            <summary>Can I change a box after adding it?</summary>
            <p>Yes. Change sizes, counts and delivery in the cart, or open the box to add items.</p>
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

export function fromPrice(item: BoxItem) {
  const cents = item.variants.map((v) => toCents(v.price));
  const low = Math.min(...cents);
  return cents.length > 1 ? `From ${formatCents(low)}` : formatCents(low);
}

function ProductRow({title, pet, catalog}: {title: string; pet: Pet; catalog: Catalog}) {
  const items = catalog.items.filter((i) => i.pet === pet);
  return (
    <section className="products page-pad" aria-labelledby={`products-${pet}`}>
      <div className="section-head">
        <h2 id={`products-${pet}`}>{title}</h2>
        <Link to={`/products?pet=${pet}`} className="text-link">
          See all {pet} products
        </Link>
      </div>
      <ul className="product-row">
        {items.map((item) => (
          <li key={item.handle} className="product-card">
            <Link to={`/products?pet=${pet}#${item.handle}`}>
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

function ReadyMade({presetKey, catalog}: {presetKey: PresetKey; catalog: Catalog}) {
  const {name, note} = PRESETS[presetKey];
  const selection = presetSelection(presetKey, catalog);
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
        {[...selectionFields(selection)].map(([field, value]) => (
          <input key={`${field}=${value}`} type="hidden" name={field} value={value} />
        ))}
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

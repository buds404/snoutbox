import {useState} from 'react';
import {Form, Link} from 'react-router';
import type {Route} from './+types/products';
import {formatCents, toCents} from '~/lib/box';
import {getCatalog} from '~/lib/catalog';
import type {BoxItem, Pet} from '~/lib/catalog/types';
import {PRODUCT_NOTES} from '~/lib/products';
import {ProductTile} from '~/components/ProductTile';

export const meta: Route.MetaFunction = () => [
  {title: 'Products · Snoutbox'},
  {
    name: 'description',
    content:
      'Every product that can go in a Snoutbox: waste bags, shampoo refills, chews, balm, litter, liners and treats, with pack sizes and prices.',
  },
];

export async function loader({context, request}: Route.LoaderArgs) {
  const catalog = await getCatalog(context.env, context.storefront);
  const pet = new URL(request.url).searchParams.get('pet');
  const filter: Pet | 'all' = pet === 'dog' || pet === 'cat' ? pet : 'all';
  return {items: catalog.items, filter};
}

const FILTERS: {value: Pet | 'all'; label: string; to: string}[] = [
  {value: 'all', label: 'All', to: '/products'},
  {value: 'dog', label: 'Dog', to: '/products?pet=dog'},
  {value: 'cat', label: 'Cat', to: '/products?pet=cat'},
];

export default function Products({loaderData}: Route.ComponentProps) {
  const {items, filter} = loaderData;
  const shown = items.filter((i) => filter === 'all' || i.pet === filter);

  return (
    <div className="products-page page-pad">
      <header className="products-head">
        <div>
          <h1>Products</h1>
          <p>Everything that can go in a box. Mix any of them, for any pet.</p>
        </div>
        <nav className="segmented" aria-label="Filter products">
          {FILTERS.map((f) => (
            <Link
              key={f.value}
              to={f.to}
              aria-current={filter === f.value ? 'page' : undefined}
              preventScrollReset
            >
              {f.label}
            </Link>
          ))}
        </nav>
      </header>
      <ul className="product-grid">
        {shown.map((item) => (
          <ProductCard key={item.handle} item={item} />
        ))}
      </ul>
    </div>
  );
}

function ProductCard({item}: {item: BoxItem}) {
  const [key, setKey] = useState(item.defaultVariant);
  const variant = item.variants.find((v) => v.key === key) ?? item.variants[0]!;

  return (
    <li className="product-item" id={item.handle}>
      <ProductTile item={item} />
      <div className="product-item-text">
        <p className="product-for">For {item.pet === 'dog' ? 'dogs' : 'cats'}</p>
        <h2>{item.title}</h2>
        <p className="product-note">{PRODUCT_NOTES[item.art]}</p>
      </div>
      <Form method="get" action="/build" className="product-item-form">
        <input type="hidden" name="item" value={item.handle} />
        {item.variants.length > 1 ? (
          <fieldset className="packs">
            <legend className="visually-hidden">Size</legend>
            {item.variants.map((v) => (
              <label key={v.key} className="pack">
                <input
                  type="radio"
                  name={`pack.${item.handle}`}
                  value={v.key}
                  checked={v.key === variant.key}
                  disabled={!v.availableForSale}
                  onChange={() => setKey(v.key)}
                />
                <span>
                  {v.detail}
                  <small>{formatCents(toCents(v.price))}</small>
                </span>
              </label>
            ))}
          </fieldset>
        ) : (
          <>
            <input type="hidden" name={`pack.${item.handle}`} value={variant.key} />
            <p className="product-one-size">{variant.detail}</p>
          </>
        )}
        <div className="product-item-buy">
          <strong>{formatCents(toCents(variant.price))}</strong>
          <button
            type="submit"
            className="button button-line"
            disabled={!variant.availableForSale}
          >
            Start a box with this
          </button>
        </div>
      </Form>
    </li>
  );
}

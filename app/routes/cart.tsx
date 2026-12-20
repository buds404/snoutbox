import {Link, data, useFetcher} from 'react-router';
import type {Route} from './+types/cart';
import {
  MAX_PER_ITEM,
  PRESETS,
  boxName,
  matchingPreset,
  formatCents,
  parseBoxSelection,
  selectionFields,
  toCents,
  type BoxSelection,
} from '~/lib/box';
import {getCatalog} from '~/lib/catalog';
import type {Catalog} from '~/lib/catalog/types';
import {getCart, type CartBox} from '~/lib/cart';
import {ProductTile} from '~/components/ProductTile';

export type CartActionData = {ok: true} | {ok: false; error: string};

export const meta: Route.MetaFunction = () => [
  {title: 'Your cart · Snoutbox'},
  {name: 'robots', content: 'noindex'},
];

export async function loader({context}: Route.LoaderArgs) {
  const catalog = await getCatalog(context.env, context.storefront);
  const cart = await getCart(context, catalog).get();
  return data(
    {cart, catalog},
    {headers: {'Cache-Control': 'private, no-store'}},
  );
}

/** Rejects cross-site form posts. The session cookie is SameSite=Lax as well. */
function isSameOrigin(request: Request) {
  const origin = request.headers.get('Origin');
  if (!origin) return true; // Same-origin navigations from older browsers omit it.
  return origin === new URL(request.url).origin;
}

const fail = (error: string, status = 400) => data<CartActionData>({ok: false, error}, {status});

/**
 * Applies one in-cart change (a count, a pack size or the delivery interval)
 * to a box's current selection. Returns null to remove the box, or an error.
 */
function editSelection(
  current: BoxSelection,
  form: FormData,
  catalog: Catalog,
): BoxSelection | null | {error: string} {
  const field = form.get('field');
  if (field === 'plan') {
    const planId = form.get('plan');
    if (!catalog.plans.some((p) => p.id === planId)) return {error: 'Choose how often the box arrives.'};
    return {...current, planId: planId as string};
  }

  const handle = form.get('handle');
  const item = catalog.items.find((i) => i.handle === handle);
  if (!item || !current.items.includes(item.handle)) return {error: 'That item isn’t in this box.'};

  if (field === 'qty') {
    const count = Number(form.get('qty'));
    if (!Number.isInteger(count) || count < 0 || count > MAX_PER_ITEM) {
      return {error: `Choose between 1 and ${MAX_PER_ITEM} of each item.`};
    }
    if (count === 0) {
      const items = current.items.filter((h) => h !== item.handle);
      return items.length ? {...current, items} : null;
    }
    return {...current, qty: {...current.qty, [item.handle]: count}};
  }

  if (field === 'pack') {
    const key = form.get('pack');
    const variant = item.variants.find((v) => v.key === key);
    if (!variant || !variant.availableForSale) return {error: `Choose a size for ${item.title}.`};
    return {...current, pack: {...current.pack, [item.handle]: variant.key}};
  }

  return {error: 'Unknown change.'};
}

export async function action({request, context}: Route.ActionArgs) {
  if (!isSameOrigin(request)) return fail('Request blocked.', 403);

  const form = await request.formData();
  const catalog = await getCatalog(context.env, context.storefront);
  const cart = getCart(context, catalog);
  const intent = form.get('intent');

  if (intent === 'add') {
    const parsed = parseBoxSelection(form, catalog);
    if (!parsed.ok) return data<CartActionData>(parsed, {status: 400});
    const result = await cart.addBox(parsed.selection);
    return data<CartActionData>(result, {status: result.ok ? 200 : 400});
  }

  const boxId = form.get('boxId');
  if (typeof boxId !== 'string' || boxId.length === 0 || boxId.length > 64) {
    return fail('Unknown box.');
  }

  if (intent === 'replace') {
    const parsed = parseBoxSelection(form, catalog);
    if (!parsed.ok) return data<CartActionData>(parsed, {status: 400});
    const result = await cart.replaceBox(boxId, parsed.selection);
    return data<CartActionData>(result, {status: result.ok ? 200 : 400});
  }

  if (intent === 'edit') {
    const current = (await cart.get()).boxes.find((b) => b.id === boxId);
    if (!current) return fail('That box is no longer in your cart.');
    const next = editSelection(current.box.selection, form, catalog);
    if (next && 'error' in next) return fail(next.error);
    const result = next ? await cart.replaceBox(boxId, next) : await cart.removeBox(boxId);
    return data<CartActionData>(result, {status: result.ok ? 200 : 400});
  }

  if (intent === 'remove') {
    const result = await cart.removeBox(boxId);
    return data<CartActionData>(result, {status: result.ok ? 200 : 400});
  }

  return fail('Unknown action.');
}

export default function CartPage({loaderData}: Route.ComponentProps) {
  const {cart, catalog} = loaderData;

  return (
    <div className="cart-page">
      <h1>Your cart</h1>

      {cart.boxes.length === 0 ? (
        <div className="cart-empty">
          <p>Your cart is empty.</p>
          <p>
            <Link className="button button-main" to="/build">
              Build a box
            </Link>
          </p>
        </div>
      ) : (
        <>
          <ul className="cart-boxes">
            {cart.boxes.map((entry) => (
              <CartBoxCard key={entry.id} entry={entry} catalog={catalog} />
            ))}
          </ul>

          <div className="cart-checkout">
            <p className="cart-total">
              First delivery <strong>{formatCents(cart.totalCents)}</strong>
            </p>
            {cart.checkoutUrl ? (
              <a className="button button-main" href={cart.checkoutUrl}>
                Go to checkout
              </a>
            ) : (
              <>
                <button type="button" className="button button-main" disabled>
                  Go to checkout
                </button>
                <p className="sample-note">
                  Checkout is off because this store runs on its{' '}
                  {catalog.source === 'local' ? 'sample catalog' : 'catalog'}. Linking a Shopify
                  store turns it on.
                </p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function CartBoxCard({entry, catalog}: {entry: CartBox; catalog: Catalog}) {
  const {id, box} = entry;
  const fetcher = useFetcher<CartActionData>({key: `cart-${id}`});
  const busy = fetcher.state !== 'idle';
  const preset = matchingPreset(box.selection, catalog);
  const name = preset ? PRESETS[preset].name : boxName(box.selection, catalog);
  const editLink = `/build?${new URLSearchParams([
    ...selectionFields(box.selection),
    ['edit', id],
  ]).toString()}`;

  return (
    <li className="cart-box" aria-busy={busy || undefined}>
      <div className="cart-box-head">
        <h2>{name}</h2>
        <Link className="text-link" to={editLink}>
          Edit box
        </Link>
      </div>

      <ul className="cart-lines">
        {box.lines.map(({item, variant, quantity}) => (
          <li key={item.handle} className="cart-line">
            <ProductTile item={item} className="mini" />
            <div className="cart-line-main">
              <span className="cart-line-name">{item.title}</span>
              {item.variants.length > 1 ? (
                <fetcher.Form method="post" action="/cart" className="cart-pack">
                  <input type="hidden" name="intent" value="edit" />
                  <input type="hidden" name="boxId" value={id} />
                  <input type="hidden" name="field" value="pack" />
                  <input type="hidden" name="handle" value={item.handle} />
                  <label>
                    <span className="visually-hidden">{item.title} size</span>
                    <select
                      name="pack"
                      defaultValue={variant.key}
                      key={variant.key}
                      disabled={busy}
                      onChange={(e) => void fetcher.submit(e.currentTarget.form)}
                    >
                      {item.variants.map((v) => (
                        <option key={v.key} value={v.key} disabled={!v.availableForSale}>
                          {v.detail} · {formatCents(toCents(v.price))}
                        </option>
                      ))}
                    </select>
                  </label>
                  <noscript>
                    <button type="submit" className="text-button">
                      Update
                    </button>
                  </noscript>
                </fetcher.Form>
              ) : (
                <span className="item-detail">{variant.detail}</span>
              )}
            </div>
            <fetcher.Form method="post" action="/cart" className="cart-qty">
              <input type="hidden" name="intent" value="edit" />
              <input type="hidden" name="boxId" value={id} />
              <input type="hidden" name="field" value="qty" />
              <input type="hidden" name="handle" value={item.handle} />
              <span className="stepper small">
                <button
                  type="submit"
                  name="qty"
                  value={quantity - 1}
                  disabled={busy}
                  aria-label={quantity === 1 ? `Remove ${item.title}` : `One fewer ${item.title}`}
                >
                  −
                </button>
                <output aria-label={`${quantity} ${item.title}`}>{quantity}</output>
                <button
                  type="submit"
                  name="qty"
                  value={quantity + 1}
                  disabled={busy || quantity >= MAX_PER_ITEM}
                  aria-label={`One more ${item.title}`}
                >
                  +
                </button>
              </span>
            </fetcher.Form>
            <span className="cart-line-price">{formatCents(toCents(variant.price) * quantity)}</span>
          </li>
        ))}
      </ul>

      <div className="cart-box-foot">
        <fetcher.Form method="post" action="/cart" className="cart-plan">
          <input type="hidden" name="intent" value="edit" />
          <input type="hidden" name="boxId" value={id} />
          <input type="hidden" name="field" value="plan" />
          <label>
            <span>Deliver</span>
            <select
              name="plan"
              defaultValue={box.plan.id}
              key={box.plan.id}
              disabled={busy}
              onChange={(e) => void fetcher.submit(e.currentTarget.form)}
            >
              {catalog.plans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name.toLowerCase()}
                </option>
              ))}
            </select>
          </label>
          <noscript>
            <button type="submit" className="text-button">
              Update
            </button>
          </noscript>
        </fetcher.Form>
        <p className="cart-discount">
          <span>Subscription saving, {box.plan.discountPercent}%</span>
          <span>−{formatCents(box.discountCents)}</span>
        </p>
        <div className="cart-box-total">
          <p>
            {formatCents(box.totalCents)} per box
            <small>about {formatCents(box.perMonthCents)} a month</small>
          </p>
          <fetcher.Form method="post" action="/cart">
            <input type="hidden" name="intent" value="remove" />
            <input type="hidden" name="boxId" value={id} />
            <button type="submit" className="text-button" disabled={busy}>
              Remove box
            </button>
          </fetcher.Form>
        </div>
      </div>

      {fetcher.state === 'idle' && fetcher.data?.ok === false && (
        <p className="add-status" role="alert" data-error>
          {fetcher.data.error}
        </p>
      )}
    </li>
  );
}

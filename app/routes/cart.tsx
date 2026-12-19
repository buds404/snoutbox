import {Form, Link, data, useNavigation} from 'react-router';
import type {Route} from './+types/cart';
import {boxName, formatCents, parseBoxSelection, SIZE_LABELS} from '~/lib/box';
import {getCatalog} from '~/lib/catalog';
import {getCart} from '~/lib/cart';
import {Photo} from '~/components/Photo';
import {PHOTOS} from '~/lib/photos';

export type CartActionData = {ok: true} | {ok: false; error: string};

export const meta: Route.MetaFunction = () => [
  {title: 'Your cart · Snoutbox'},
  {name: 'robots', content: 'noindex'},
];

export async function loader({context}: Route.LoaderArgs) {
  const catalog = await getCatalog(context.env, context.storefront);
  const cart = await getCart(context, catalog).get();
  return data(
    {cart, source: catalog.source},
    {headers: {'Cache-Control': 'private, no-store'}},
  );
}

/** Rejects cross-site form posts. The session cookie is SameSite=Lax as well. */
function isSameOrigin(request: Request) {
  const origin = request.headers.get('Origin');
  if (!origin) return true; // Same-origin navigations from older browsers omit it.
  return origin === new URL(request.url).origin;
}

export async function action({request, context}: Route.ActionArgs) {
  if (!isSameOrigin(request)) {
    return data<CartActionData>({ok: false, error: 'Request blocked.'}, {status: 403});
  }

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

  if (intent === 'remove') {
    const boxId = form.get('boxId');
    if (typeof boxId !== 'string' || boxId.length > 64) {
      return data<CartActionData>({ok: false, error: 'Unknown box.'}, {status: 400});
    }
    const result = await cart.removeBox(boxId);
    return data<CartActionData>(result, {status: result.ok ? 200 : 400});
  }

  return data<CartActionData>({ok: false, error: 'Unknown action.'}, {status: 400});
}

export default function CartPage({loaderData, actionData}: Route.ComponentProps) {
  const {cart, source} = loaderData;
  const navigation = useNavigation();
  const busy = navigation.state !== 'idle';

  return (
    <div className="cart-page">
      <h1>Your cart</h1>
      {actionData && !actionData.ok && (
        <p className="add-status" role="alert" data-error>
          {actionData.error}
        </p>
      )}

      {cart.boxes.length === 0 ? (
        <div className="cart-empty">
          <p>Your cart is empty.</p>
          <p>
            <Link className="button button-main" to="/#build">
              Build a box
            </Link>
          </p>
        </div>
      ) : (
        <>
          <ul className="cart-boxes">
            {cart.boxes.map(({id, box}) => (
              <li key={id} className="cart-box">
                <Photo
                  className="cart-photo"
                  photo={box.selection.pet === 'cat' ? PHOTOS.catPick : PHOTOS.dogPick}
                />
                <div>
                  <h2>{boxName(box.selection)}</h2>
                  <p className="cart-meta">
                    {box.selection.size ? `${SIZE_LABELS[box.selection.size]} · ` : ''}
                    {box.plan.name}
                  </p>
                  <ul className="cart-lines">
                    {box.lines.map(({item, variant, quantity}) => (
                      <li key={item.handle}>
                        <span>
                          {quantity > 1 ? `${quantity} × ` : ''}
                          {item.title}
                          <span className="item-detail"> {variant.detail}</span>
                        </span>
                        <span>{formatCents(Math.round(Number(variant.price.amount) * 100) * quantity)}</span>
                      </li>
                    ))}
                    <li className="cart-discount">
                      <span>Subscription saving, {box.plan.discountPercent}%</span>
                      <span>−{formatCents(box.discountCents)}</span>
                    </li>
                  </ul>
                  <p className="cart-box-total">
                    {formatCents(box.totalCents)} per box, about {formatCents(box.perMonthCents)} a month
                  </p>
                  <Form method="post">
                    <input type="hidden" name="intent" value="remove" />
                    <input type="hidden" name="boxId" value={id} />
                    <button type="submit" className="text-button" disabled={busy}>
                      Remove {boxName(box.selection).toLowerCase()}
                    </button>
                  </Form>
                </div>
              </li>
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
                  {source === 'local' ? 'sample catalog' : 'catalog'}. Linking a Shopify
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

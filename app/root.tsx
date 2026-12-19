import {useNonce} from '@shopify/hydrogen';
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
  useRouteError,
  type ShouldRevalidateFunction,
} from 'react-router';
import type {Route} from './+types/root';
import fontUrl from '~/assets/fonts/familjen-grotesk.woff2?url';
import displayFontUrl from '~/assets/fonts/alfa-slab-one.woff2?url';
import appStyles from '~/styles/app.css?url';
import {getCatalog} from '~/lib/catalog';
import {getCart} from '~/lib/cart';
import {SiteFooter, SiteHeader} from '~/components/chrome';

export const shouldRevalidate: ShouldRevalidateFunction = ({
  formMethod,
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}) => {
  // The cart count changes only after a form submission.
  if (formMethod && formMethod !== 'GET') return true;
  if (currentUrl.toString() === nextUrl.toString()) return true;
  return defaultShouldRevalidate && currentUrl.pathname !== nextUrl.pathname;
};

export function links() {
  return [
    {rel: 'preload', href: fontUrl, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous'},
    {rel: 'preload', href: displayFontUrl, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous'},
    {rel: 'stylesheet', href: appStyles},
    {rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg'},
  ];
}

export async function loader({context}: Route.LoaderArgs) {
  const catalog = await getCatalog(context.env, context.storefront);
  const cart = await getCart(context, catalog).get();
  return {cartCount: cart.boxes.length};
}

export function Layout({children}: {children?: React.ReactNode}) {
  const nonce = useNonce();
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="theme-color" content="#1d3a9e" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App({loaderData}: Route.ComponentProps) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader cartCount={loaderData.cartCount} />
      <main id="main">
        <Outlet />
      </main>
      <SiteFooter />
    </>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const message =
    status === 404
      ? 'We couldn’t find that page.'
      : 'Something went wrong on our side. Try again in a minute.';
  return (
    <main id="main" className="error-page">
      <h1 className="display">{status === 404 ? 'Page not found' : 'Something broke'}</h1>
      <p>{message}</p>
      <p>
        <a className="ribbon-button" href="/">
          Go to the home page
        </a>
      </p>
    </main>
  );
}

import {createHydrogenContext} from '@shopify/hydrogen';
import {AppSession} from '~/lib/session';
import {CART_QUERY_FRAGMENT} from '~/lib/cart/fragment';
import type {CartApiQueryFragment} from 'storefrontapi.generated';

const additionalContext = {} as const;
type AdditionalContextType = typeof additionalContext;

declare global {
  interface HydrogenAdditionalContext extends AdditionalContextType {}
  interface HydrogenCustomCartFragment extends CartApiQueryFragment {}
}

/** Builds the Hydrogen context for each request. */
export async function createHydrogenRouterContext(
  request: Request,
  env: Env,
  executionContext: ExecutionContext,
) {
  if (!env?.SESSION_SECRET || env.SESSION_SECRET.length < 32) {
    throw new Error('SESSION_SECRET must be set to at least 32 characters');
  }

  const waitUntil = executionContext.waitUntil.bind(executionContext);
  const [cache, session] = await Promise.all([
    caches.open('hydrogen'),
    AppSession.init(request, [env.SESSION_SECRET]),
  ]);

  // Hydrogen needs a store domain to build its Storefront client in production.
  // On the local catalog the client is never called, so mock.shop stands in.
  const hydrogenEnv: Env = {
    ...env,
    PUBLIC_STORE_DOMAIN: env.PUBLIC_STORE_DOMAIN || 'mock.shop',
  };

  return createHydrogenContext(
    {
      env: hydrogenEnv,
      request,
      cache,
      waitUntil,
      session,
      i18n: {language: 'EN', country: 'US'},
      cart: {queryFragment: CART_QUERY_FRAGMENT},
    },
    additionalContext,
  );
}

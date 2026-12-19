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

/**
 * Opens the Cache API store Hydrogen uses for sub-request caching. Oxygen
 * provides it; some edge runtimes do not, and Hydrogen then skips caching.
 */
async function openCache(): Promise<Cache | undefined> {
  if (typeof caches === 'undefined') return undefined;
  try {
    return await caches.open('hydrogen');
  } catch {
    return undefined;
  }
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
    openCache(),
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

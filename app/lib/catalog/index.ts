import type {Storefront} from '@shopify/hydrogen';
import {localCatalog} from './local';
import {loadShopifyCatalog} from './shopify';
import type {Catalog} from './types';

export type {Catalog} from './types';

/**
 * Chooses the data source. Set SNOUTBOX_CATALOG_SOURCE=shopify together with
 * PUBLIC_STORE_DOMAIN and PUBLIC_STOREFRONT_API_TOKEN to read from a store.
 * Anything else uses the bundled local catalog.
 */
export function catalogSource(env: Env): Catalog['source'] {
  return env.SNOUTBOX_CATALOG_SOURCE === 'shopify' && env.PUBLIC_STORE_DOMAIN
    ? 'shopify'
    : 'local';
}

export async function getCatalog(env: Env, storefront: Storefront): Promise<Catalog> {
  if (catalogSource(env) === 'local') return localCatalog;
  return loadShopifyCatalog(storefront);
}

import type {HydrogenCart, HydrogenSession} from '@shopify/hydrogen';
import type {Catalog} from '~/lib/catalog/types';
import {createLocalCart} from './local';
import {createShopifyCart} from './shopify';
import type {CartService} from './types';

export type {CartBox, CartService, SnoutCart} from './types';

export function getCart(
  context: {cart: HydrogenCart; session: HydrogenSession},
  catalog: Catalog,
): CartService {
  return catalog.source === 'shopify'
    ? createShopifyCart(context.cart, catalog)
    : createLocalCart(context.session, catalog);
}

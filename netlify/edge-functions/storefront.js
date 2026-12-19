/* global Netlify */
// Runs the Hydrogen worker build on Netlify's edge runtime (Deno).
// `npm run build` writes dist/server/index.js as a module worker with a
// fetch(request, env, executionContext) handler; this adapts Netlify's
// edge function signature to it. Static files in dist/client are served
// by Netlify's CDN and never reach this function (see excludedPath).
import storefront from '../../dist/server/index.js';

const ENV_KEYS = [
  'SESSION_SECRET',
  'SNOUTBOX_CATALOG_SOURCE',
  'PUBLIC_STORE_DOMAIN',
  'PUBLIC_STOREFRONT_API_TOKEN',
  'PRIVATE_STOREFRONT_API_TOKEN',
  'PUBLIC_STOREFRONT_ID',
  'PUBLIC_CHECKOUT_DOMAIN',
];

function readEnv() {
  const env = {};
  for (const key of ENV_KEYS) {
    const value = Netlify.env.get(key);
    if (value !== undefined) env[key] = value;
  }
  return env;
}

export default async function handler(request, context) {
  return storefront.fetch(request, readEnv(), {
    waitUntil: (promise) => context.waitUntil(promise),
    passThroughOnException: () => {},
  });
}

export const config = {
  path: '/*',
  excludedPath: ['/assets/*', '/favicon.svg'],
};

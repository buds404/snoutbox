import type {IGraphQLConfig} from 'graphql-config';
import {getSchema} from '@shopify/hydrogen-codegen';

/**
 * GraphQL Config for Storefront API codegen.
 * @see https://the-guild.dev/graphql/config/docs/user/usage
 */
const graphqlConfig: IGraphQLConfig = {
  projects: {
    default: {
      schema: getSchema('storefront'),
      documents: ['./app/**/*.{ts,tsx}'],
    },
  },
};

export default graphqlConfig;

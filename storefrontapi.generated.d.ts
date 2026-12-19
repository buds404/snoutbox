/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as StorefrontAPI from '@shopify/hydrogen/storefront-api-types';

export type CartApiQueryFragment = Pick<
  StorefrontAPI.Cart,
  'id' | 'checkoutUrl' | 'totalQuantity'
> & {
  lines: {
    nodes: Array<
      | (Pick<StorefrontAPI.CartLine, 'id' | 'quantity'> & {
          attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
          merchandise: Pick<StorefrontAPI.ProductVariant, 'id'>;
          sellingPlanAllocation?: StorefrontAPI.Maybe<{
            sellingPlan: Pick<StorefrontAPI.SellingPlan, 'id'>;
          }>;
        })
      | (Pick<StorefrontAPI.ComponentizableCartLine, 'id' | 'quantity'> & {
          attributes: Array<Pick<StorefrontAPI.Attribute, 'key' | 'value'>>;
          merchandise: Pick<StorefrontAPI.ProductVariant, 'id'>;
          sellingPlanAllocation?: StorefrontAPI.Maybe<{
            sellingPlan: Pick<StorefrontAPI.SellingPlan, 'id'>;
          }>;
        })
    >;
  };
};

export type SnoutboxCatalogQueryVariables = StorefrontAPI.Exact<{
  country?: StorefrontAPI.InputMaybe<StorefrontAPI.CountryCode>;
  language?: StorefrontAPI.InputMaybe<StorefrontAPI.LanguageCode>;
}>;

export type SnoutboxCatalogQuery = {
  products: {
    nodes: Array<
      Pick<StorefrontAPI.Product, 'handle' | 'title' | 'description'> & {
        pet?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        art?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        refill?: StorefrontAPI.Maybe<Pick<StorefrontAPI.Metafield, 'value'>>;
        variants: {
          nodes: Array<
            Pick<
              StorefrontAPI.ProductVariant,
              'id' | 'title' | 'availableForSale'
            > & {
              price: Pick<StorefrontAPI.MoneyV2, 'amount' | 'currencyCode'>;
              selectedOptions: Array<
                Pick<StorefrontAPI.SelectedOption, 'name' | 'value'>
              >;
            }
          >;
        };
        sellingPlanGroups: {
          nodes: Array<{
            sellingPlans: {
              nodes: Array<
                Pick<StorefrontAPI.SellingPlan, 'id' | 'name'> & {
                  options: Array<
                    Pick<StorefrontAPI.SellingPlanOption, 'name' | 'value'>
                  >;
                  priceAdjustments: Array<{
                    adjustmentValue: Pick<
                      StorefrontAPI.SellingPlanPercentagePriceAdjustment,
                      'adjustmentPercentage'
                    >;
                  }>;
                }
              >;
            };
          }>;
        };
      }
    >;
  };
};

interface GeneratedQueryTypes {
  '#graphql\n  query SnoutboxCatalog($country: CountryCode, $language: LanguageCode)\n  @inContext(country: $country, language: $language) {\n    products(first: 30, query: "tag:snoutbox", sortKey: CREATED_AT) {\n      nodes {\n        handle\n        title\n        description\n        pet: metafield(namespace: "snoutbox", key: "pet") {\n          value\n        }\n        art: metafield(namespace: "snoutbox", key: "art") {\n          value\n        }\n        refill: metafield(namespace: "snoutbox", key: "refill") {\n          value\n        }\n        variants(first: 5) {\n          nodes {\n            id\n            title\n            availableForSale\n            price {\n              amount\n              currencyCode\n            }\n            selectedOptions {\n              name\n              value\n            }\n          }\n        }\n        sellingPlanGroups(first: 1) {\n          nodes {\n            sellingPlans(first: 5) {\n              nodes {\n                id\n                name\n                options {\n                  name\n                  value\n                }\n                priceAdjustments {\n                  adjustmentValue {\n                    ... on SellingPlanPercentagePriceAdjustment {\n                      adjustmentPercentage\n                    }\n                  }\n                }\n              }\n            }\n          }\n        }\n      }\n    }\n  }\n': {
    return: SnoutboxCatalogQuery;
    variables: SnoutboxCatalogQueryVariables;
  };
}

interface GeneratedMutationTypes {}

declare module '@shopify/hydrogen' {
  interface StorefrontQueries extends GeneratedQueryTypes {}
  interface StorefrontMutations extends GeneratedMutationTypes {}
}

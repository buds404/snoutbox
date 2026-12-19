// The cart fields this storefront reads. Hydrogen's cart handler requires the
// fragment to be named CartApiQuery.
// @see https://shopify.dev/docs/api/storefront/latest/queries/cart
export const CART_QUERY_FRAGMENT = `#graphql
  fragment CartApiQuery on Cart {
    id
    checkoutUrl
    totalQuantity
    lines(first: 60) {
      nodes {
        id
        quantity
        attributes {
          key
          value
        }
        merchandise {
          ... on ProductVariant {
            id
          }
        }
        sellingPlanAllocation {
          sellingPlan {
            id
          }
        }
      }
    }
  }
` as const;

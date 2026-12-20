import type {BoxItem} from '~/lib/catalog/types';
import {PRODUCT_IMAGES} from '~/lib/products';

/** The square product picture on its studio-grey tile. */
export function ProductTile({item, className}: {item: BoxItem; className?: string}) {
  const image = PRODUCT_IMAGES[item.art];
  return (
    <div className={className ? `product-tile ${className}` : 'product-tile'}>
      <img src={image.src} alt={image.alt} width={800} height={800} loading="lazy" decoding="async" />
    </div>
  );
}

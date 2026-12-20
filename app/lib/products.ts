import type {ItemArt} from '~/lib/catalog/types';
import bags from '~/assets/products/bags.jpg?url';
import pouch from '~/assets/products/pouch.jpg?url';
import chews from '~/assets/products/chews.jpg?url';
import balm from '~/assets/products/balm.jpg?url';
import litter from '~/assets/products/litter.jpg?url';
import liners from '~/assets/products/liners.jpg?url';
import treats from '~/assets/products/treats.jpg?url';
import foam from '~/assets/products/foam.jpg?url';
import box from '~/assets/products/box.jpg?url';

export interface ProductImage {
  src: string;
  alt: string;
}

/**
 * Concept renders of Snoutbox's own packaging, made for this portfolio piece.
 * Swap them for real product photography when there is a product.
 */
export const PRODUCT_IMAGES: Record<ItemArt, ProductImage> = {
  bags: {src: bags, alt: 'Green compostable waste bag rolls beside a kraft paper box'},
  pouch: {src: pouch, alt: 'A shampoo refill pouch beside an aluminium pump bottle'},
  chews: {src: chews, alt: 'A kraft paper bag of ridged dental chews'},
  balm: {src: balm, alt: 'An open aluminium tin of paw balm'},
  litter: {src: litter, alt: 'A kraft paper sack of pine pellet litter'},
  liners: {src: liners, alt: 'A stack of green tray liners beside a kraft paper box'},
  treats: {src: treats, alt: 'A glass jar of crunchy cat treats'},
  foam: {src: foam, alt: 'A foam shampoo refill pouch beside a pump bottle'},
};

export const BOX_IMAGE: ProductImage & {width: number; height: number} = {
  src: box,
  alt: 'An open Snoutbox packed with waste bags, a shampoo pouch, chews and paw balm',
  width: 1400,
  height: 933,
};

/** One line on why each item is in the box, shown on product cards. */
export const PRODUCT_NOTES: Record<ItemArt, string> = {
  bags: 'Thick, leak-proof, and they break down in a home compost.',
  pouch: 'Gentle oat wash. Pour it into the bottle from your first box.',
  chews: 'Ridged chews that scrape plaque while they chew.',
  balm: 'Shea and beeswax for cracked pads after long walks.',
  litter: 'Pine pellets swell and lock in smells. No clumping dust.',
  liners: 'Tray liners that lift out in one go and compost.',
  treats: 'Crunchy chicken bites that clean as they chew.',
  foam: 'Rinse-free foam for cats who won’t go near a bath.',
};

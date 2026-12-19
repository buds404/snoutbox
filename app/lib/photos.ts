import dogField from '~/assets/photos/dog-field.jpg?url';
import catBed from '~/assets/photos/cat-bed.jpg?url';
import dogPuppy from '~/assets/photos/dog-puppy.jpg?url';
import catBlanket from '~/assets/photos/cat-blanket.jpg?url';
import dogResting from '~/assets/photos/dog-resting.jpg?url';
import catKittens from '~/assets/photos/cat-kittens.jpg?url';
import dogAndCat from '~/assets/photos/hero-dog-cat.jpg?url';

export interface Photo {
  src: string;
  width: number;
  height: number;
  alt: string;
  by: string;
  page: string;
}

/**
 * Stand-in photographs, all CC0 on Wikimedia Commons (originally on Unsplash).
 * Swap them for the brand's own shoot when there is one.
 */
export const PHOTOS = {
  dogDoor: {
    src: dogField,
    width: 1400,
    height: 861,
    alt: 'A wet golden dog sitting in a field',
    by: 'Overture Creations',
    page: 'https://commons.wikimedia.org/wiki/File:Farm_Dog_in_the_Rain_(Unsplash).jpg',
  },
  catDoor: {
    src: catBed,
    width: 1400,
    height: 933,
    alt: 'A grey kitten lying on a white bed',
    by: 'Freddie Marriage',
    page: 'https://commons.wikimedia.org/wiki/File:Freddie_marriage_2015_(Unsplash).jpg',
  },
  dogPick: {
    src: dogPuppy,
    width: 900,
    height: 602,
    alt: 'A chocolate puppy looking up',
    by: 'Jairo Alzate',
    page: 'https://commons.wikimedia.org/wiki/File:Puppy_by_Jairo_Alzate,_2015.jpg',
  },
  catPick: {
    src: catBlanket,
    width: 900,
    height: 563,
    alt: 'A tabby cat peeking out from under a blanket',
    by: 'Mikhail Vasilyev',
    page: 'https://commons.wikimedia.org/wiki/File:Tambov,_Russia_(Unsplash_NodtnCsLdTE).jpg',
  },
  dogRest: {
    src: dogResting,
    width: 1400,
    height: 928,
    alt: 'A black and tan dog resting its head on a wooden floor',
    by: 'Dominik QN',
    page: 'https://commons.wikimedia.org/wiki/File:Dominik_QN_2014-10-04_(Unsplash).jpg',
  },
  kittens: {
    src: catKittens,
    width: 1400,
    height: 933,
    alt: 'Three tabby kittens curled up on a towel',
    by: 'Q’AILA',
    page: 'https://commons.wikimedia.org/wiki/File:Snuggly_kittens_(Unsplash).jpg',
  },
  together: {
    src: dogAndCat,
    width: 1400,
    height: 824,
    alt: 'A dog and a cat lying together on the grass',
    by: 'Krista Mangulsone',
    page: 'https://commons.wikimedia.org/wiki/File:Real_life_best_friends_(Unsplash).jpg',
  },
} satisfies Record<string, Photo>;


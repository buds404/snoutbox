import dogField from '~/assets/photos/dog-field.jpg?url';
import catBed from '~/assets/photos/cat-bed.jpg?url';
import dogPuppy from '~/assets/photos/dog-puppy.jpg?url';
import catBlanket from '~/assets/photos/cat-blanket.jpg?url';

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
} satisfies Record<string, Photo>;


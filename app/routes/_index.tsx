import {useEffect, useMemo, useRef, useState} from 'react';
import type {Route} from './+types/_index';
import {
  formatCents,
  parseBoxSelection,
  presetSelection,
  priceBox,
  variantFor,
  type BoxSelection,
} from '~/lib/box';
import {getCatalog} from '~/lib/catalog';
import type {Catalog, Pet} from '~/lib/catalog/types';
import {PHOTOS} from '~/lib/photos';
import {BoxBuilder} from '~/components/BoxBuilder';
import {Photo} from '~/components/Photo';

export const meta: Route.MetaFunction = () => [
  {title: 'Snoutbox · Everyday pet care, in one box'},
  {
    name: 'description',
    content:
      'Waste bags, shampoo refills, chews and litter for your dog or cat. Choose what goes in, and it arrives every 4, 6 or 8 weeks.',
  },
];

export async function loader({context, request}: Route.LoaderArgs) {
  const catalog = await getCatalog(context.env, context.storefront);
  const params = new URL(request.url).searchParams;
  const fromUrl = params.has('plan') ? parseBoxSelection(params, catalog) : null;
  const petOnly = params.get('pet') === 'cat' ? 'cat' : 'dog';
  return {
    catalog,
    initial: fromUrl?.ok ? fromUrl.selection : starterFor(petOnly, catalog),
  };
}

/** The default box for a pet: a medium dog, or a cat, with everything ticked. */
function starterFor(pet: Pet, catalog: Catalog): BoxSelection {
  return pet === 'cat'
    ? presetSelection('cat', catalog)
    : {...presetSelection('small-dog', catalog), size: 'm'};
}

function toParams(selection: BoxSelection) {
  const params = new URLSearchParams({pet: selection.pet, plan: selection.planId});
  if (selection.size) params.set('size', selection.size);
  for (const item of selection.items) params.append('item', item);
  return params;
}

const RANGES = [
  {pet: 'dog', title: 'For dogs', photo: PHOTOS.dogDoor, size: 'm'},
  {pet: 'cat', title: 'For cats', photo: PHOTOS.catDoor, size: null},
] as const;

export default function Home({loaderData}: Route.ComponentProps) {
  const {catalog} = loaderData;
  const [selection, setSelection] = useState<BoxSelection>(loaderData.initial);
  const priced = useMemo(() => priceBox(selection, catalog), [selection, catalog]);
  const buildHeading = useRef<HTMLHeadingElement>(null);

  // Keep the choice in the address so a refresh or a shared link restores it.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const url = new URL(window.location.href);
    url.search = toParams(selection).toString();
    window.history.replaceState(window.history.state, '', url);
  }, [selection]);

  const startWith = (pet: Pet) => (event: React.MouseEvent) => {
    event.preventDefault();
    setSelection(starterFor(pet, catalog));
    document.getElementById('build')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
    buildHeading.current?.focus({preventScroll: true});
  };

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <Photo photo={PHOTOS.together} className="hero-photo" eager />
        <div className="hero-copy wrap">
          <h1 id="hero-title">Everyday pet care, in one box</h1>
          <p>
            Waste bags, shampoo refills, chews and litter for your dog or cat. You choose what
            goes in, and it arrives every 4, 6 or 8 weeks.
          </p>
          <div className="actions">
            <a className="button button-main" href="/?pet=dog#build" onClick={startWith('dog')}>
              Build a dog box
            </a>
            <a className="button button-light" href="/?pet=cat#build" onClick={startWith('cat')}>
              Build a cat box
            </a>
          </div>
        </div>
      </section>

      <div className="strip">
        <ul className="wrap">
          <li>10% off every box</li>
          <li>Skip or pause any time</li>
          <li>Refills instead of new bottles</li>
        </ul>
      </div>

      <section className="ranges wrap" id="how" aria-labelledby="ranges-title">
        <h2 id="ranges-title">What can go in</h2>
        <div className="range-grid">
          {RANGES.map((range) => (
            <article key={range.pet} className="range">
              <Photo photo={range.photo} className="range-photo" />
              <div className="range-body">
                <h3>{range.title}</h3>
                <ul>
                  {catalog.items
                    .filter((i) => i.pet === range.pet)
                    .map((item) => {
                      const v = variantFor(item, range.size);
                      return (
                        <li key={item.handle}>
                          <span>
                            {item.title}
                            <small>{v?.detail}</small>
                          </span>
                          <span>{v ? formatCents(Math.round(Number(v.price.amount) * 100)) : ''}</span>
                        </li>
                      );
                    })}
                </ul>
                <a
                  className="text-link"
                  href={`/?pet=${range.pet}#build`}
                  onClick={startWith(range.pet)}
                >
                  Build a {range.pet} box
                </a>
              </div>
            </article>
          ))}
        </div>
        <p className="sample-note">
          Dog prices are for a medium dog. Sample prices for a concept store.
        </p>
      </section>

      <section className="build" id="build" aria-labelledby="build-title">
        <div className="wrap">
          <h2 id="build-title" tabIndex={-1} ref={buildHeading}>
            Build your box
          </h2>
          <BoxBuilder
            catalog={catalog}
            selection={selection}
            priced={priced}
            onChange={setSelection}
          />
        </div>
      </section>

      <section className="refill wrap" aria-labelledby="refill-title">
        <Photo photo={PHOTOS.dogRest} className="refill-photo" />
        <div className="refill-text">
          <h2 id="refill-title">The bottle comes once. After that, refills.</h2>
          <p>
            Your first box brings an aluminium bottle. Later boxes bring a pouch that you pour
            into it. Put the empty pouch in your next box and we take it back.
          </p>
          <p>
            Waste bags are plant-based and compost at home, and the box itself is recycled
            cardboard with paper tape.
          </p>
        </div>
      </section>

      <section className="faq wrap" id="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Questions</h2>
        <div className="faq-list">
          <details>
            <summary>Can I skip a delivery?</summary>
            <p>Yes. Skip, pause or change the box up to two days before it ships.</p>
          </details>
          <details>
            <summary>What if my pet won’t touch something?</summary>
            <p>Untick it in the builder and it won’t come again.</p>
          </details>
          <details>
            <summary>Do you send medicine or flea treatments?</summary>
            <p>
              No. Medicine, flea and tick treatments and prescription food need your vet, so
              they stay out of the box.
            </p>
          </details>
          <details>
            <summary>Can I order a dog box and a cat box?</summary>
            <p>Yes. Build one, add it to the cart, then build the other. Up to three boxes.</p>
          </details>
          <details>
            <summary>Do you deliver to me?</summary>
            <p>Not yet. Snoutbox is a concept store, so nothing ships.</p>
          </details>
        </div>
      </section>

      <section className="closing" aria-labelledby="closing-title">
        <Photo photo={PHOTOS.kittens} className="closing-photo" />
        <div className="closing-copy wrap">
          <h2 id="closing-title">Less shopping for the small stuff</h2>
          <a className="button button-light" href="#build">
            Build your box
          </a>
        </div>
      </section>
    </>
  );
}

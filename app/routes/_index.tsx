import {useEffect, useMemo, useRef, useState} from 'react';
import {useFetcher} from 'react-router';
import type {Route} from './+types/_index';
import {
  boxName,
  deliveriesPerYear,
  formatCents,
  parseBoxSelection,
  presetSelection,
  priceBox,
  variantFor,
  type BoxSelection,
} from '~/lib/box';
import {getCatalog} from '~/lib/catalog';
import type {Catalog} from '~/lib/catalog/types';
import {BoxScene, ItemShape, Rosette} from '~/components/art';
import {BoxBuilder} from '~/components/BoxBuilder';
import {AddBoxStatus} from '~/components/AddBoxStatus';
import type {CartActionData} from '~/routes/cart';

export const meta: Route.MetaFunction = () => [
  {title: 'Snoutbox · Everyday pet care, delivered every month'},
  {
    name: 'description',
    content:
      'Waste bags, shampoo refills, dental chews and litter in one compostable box. Pick what goes in and skip a month whenever you like.',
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
function starterFor(pet: 'dog' | 'cat', catalog: Catalog): BoxSelection {
  return pet === 'cat'
    ? presetSelection('cat', catalog)
    : {...presetSelection('small-dog', catalog), size: 'm'};
}

const PRESETS = [
  {key: 'small-dog', name: 'Small dog box', note: 'For dogs up to 10 kg'},
  {key: 'big-dog', name: 'Large dog box', note: 'For dogs over 25 kg'},
  {key: 'cat', name: 'Cat box', note: 'Litter included'},
] as const;

function toParams(selection: BoxSelection) {
  const params = new URLSearchParams({pet: selection.pet, plan: selection.planId});
  if (selection.size) params.set('size', selection.size);
  for (const item of selection.items) params.append('item', item);
  return params;
}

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

  const startWith = (next: BoxSelection) => {
    setSelection(next);
    const target = document.getElementById('build');
    target?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
    buildHeading.current?.focus({preventScroll: true});
  };

  const dogItems = catalog.items.filter((i) => i.pet === 'dog');
  const refill = catalog.items.find((i) => i.pet === selection.pet && i.refill);
  const weeks = priced?.plan.intervalWeeks ?? catalog.plans[0]!.intervalWeeks;
  const yearly = deliveriesPerYear(weeks);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title" className="display">
            Everyday pet care, in&nbsp;one&nbsp;box
          </h1>
          <p className="hero-lede">
            Waste bags, shampoo refills, chews and litter for your dog or cat. You choose what goes
            in, and it arrives every 4, 6 or 8 weeks.
          </p>
          <div className="hero-actions">
            {(['dog', 'cat'] as const).map((pet) => (
              <a
                key={pet}
                className="ribbon-button"
                href={`/?pet=${pet}#build`}
                onClick={(event) => {
                  event.preventDefault();
                  startWith(starterFor(pet, catalog));
                }}
              >
                Build a {pet} box
              </a>
            ))}
          </div>
        </div>
        <div className="hero-art">
          <BoxScene
            className="hero-box"
            label="An open Snoutbox with waste bags, a shampoo pouch, dental chews and paw balm"
            slots={dogItems.map((i) => ({key: i.handle, art: i.art, shown: true}))}
          />
          <Rosette className="hero-rosette" pet="dog" tails={['Refills inside', 'Every 4 weeks']} />
        </div>
      </section>

      <div className="flow">
        <section className="proof" id="how" aria-labelledby="proof-title">
          <h2 id="proof-title" className="heading">
            What’s in a medium dog box
          </h2>
          <p className="proof-note">
            A cat box swaps these for pine litter, tray liners, dental treats and a foam shampoo
            refill.
          </p>
          <ul className="proof-list">
            {dogItems.map((item) => {
              const v = variantFor(item, 'm');
              return (
                <li key={item.handle}>
                  <svg viewBox="0 0 100 130" aria-hidden="true">
                    <ItemShape art={item.art} />
                  </svg>
                  <strong>{item.title}</strong>
                  <span>{v?.detail}</span>
                  <span className="muted">{item.detail}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="clue" aria-labelledby="clue-title">
          <div className="clue-art">
            <svg viewBox="0 0 100 130" className="clue-bottle" aria-hidden="true">
              <ItemShape art="bottle" />
            </svg>
            <svg viewBox="0 0 100 130" className="clue-pouch" aria-hidden="true">
              <ItemShape art="pouch" />
            </svg>
          </div>
          <div className="clue-text">
            <h2 id="clue-title" className="heading">
              The bottle comes once. After that, refills.
            </h2>
            <p>
              Box one brings an aluminium bottle. Later boxes bring a pouch you pour into it. Put
              the empty pouch in your next box and it comes back to us.
            </p>
          </div>
        </section>

        <section className="build" id="build" aria-labelledby="build-title">
          <h2 id="build-title" className="heading" tabIndex={-1} ref={buildHeading}>
            Build your box
          </h2>
          <BoxBuilder
            catalog={catalog}
            selection={selection}
            priced={priced}
            onChange={setSelection}
          />
        </section>

        <section className="difference" aria-labelledby="difference-title">
          <h2 id="difference-title" className="heading">
            Box one, then every box after
          </h2>
          <figure>
            <BoxScene
              label="Box one with a refill bottle"
              slots={[
                {key: 'bottle', art: 'bottle', shown: true},
                {key: 'refill', art: refill?.art ?? 'pouch', shown: true},
              ]}
            />
            <figcaption>Box one: the bottle and a full pouch.</figcaption>
          </figure>
          <figure>
            <BoxScene
              label="A later box with a refill pouch only"
              slots={[
                {key: 'bottle', art: 'bottle', shown: false},
                {key: 'refill', art: refill?.art ?? 'pouch', shown: true},
              ]}
            />
            <figcaption>
              Every box after: the pouch only. Every {weeks} weeks that’s {yearly} deliveries a
              year and still one bottle.
            </figcaption>
          </figure>
        </section>

        <section className="limit" aria-labelledby="limit-title">
          <h2 id="limit-title" className="heading">
            What we don’t send
          </h2>
          <p>
            Medicine, flea and tick treatments, and prescription food. Those need your vet, so
            they stay out of the box.
          </p>
        </section>

        <section className="plans" id="plans" aria-labelledby="plans-title">
          <h2 id="plans-title" className="heading">
            Three ways to start
          </h2>
          <ul className="plan-rows">
            {PRESETS.map((preset) => (
              <PlanRow
                key={preset.key}
                preset={preset}
                catalog={catalog}
                onStart={(key) => startWith(presetSelection(key, catalog))}
              />
            ))}
          </ul>
          <p className="sample-note">
            Prices are per delivery every 4 weeks, with the subscription saving. Sample prices
            for this concept store.
          </p>
        </section>

        <section className="faq" id="faq" aria-labelledby="faq-title">
          <h2 id="faq-title" className="heading">
            Questions
          </h2>
          <details>
            <summary>Can I skip a month?</summary>
            <p>Yes. Skip, pause or change the box up to two days before it ships.</p>
          </details>
          <details>
            <summary>What if my pet won’t touch something?</summary>
            <p>Take it out of the box in the builder and it won’t come again.</p>
          </details>
          <details>
            <summary>What is the box made of?</summary>
            <p>Recycled cardboard and paper tape, so it can go in the recycling or the compost.</p>
          </details>
          <details>
            <summary>Do you deliver to me?</summary>
            <p>Not yet. Snoutbox is a concept store, so nothing ships.</p>
          </details>
        </section>

        <section className="next" aria-labelledby="next-title">
          <div className="next-art">
            <Rosette
              className="next-rosette"
              pet={selection.pet}
              price={priced ? formatCents(priced.totalCents) : '—'}
              tails={[boxName(selection).replace(' box', ''), priced ? priced.plan.name : 'Pick items']}
            />
            <BoxScene
              label={`Your ${boxName(selection).toLowerCase()}`}
              slots={catalog.items
                .filter((i) => i.pet === selection.pet)
                .map((i) => ({key: i.handle, art: i.art, shown: selection.items.includes(i.handle)}))}
            />
          </div>
          <div className="next-text">
            <h2 id="next-title" className="heading">
              Your {boxName(selection).toLowerCase()}
            </h2>
            <p>
              {priced
                ? `${priced.lines.length} ${priced.lines.length === 1 ? 'item' : 'items'}, ${priced.plan.name.toLowerCase()}, ${formatCents(priced.totalCents)} per box.`
                : 'Nothing in it yet.'}{' '}
              <a href="#build">Change the box</a>
            </p>
            <QuickAdd selection={selection} disabled={!priced} />
          </div>
        </section>
      </div>
    </>
  );
}

function PlanRow({
  preset,
  catalog,
  onStart,
}: {
  preset: (typeof PRESETS)[number];
  catalog: Catalog;
  onStart: (key: (typeof PRESETS)[number]['key']) => void;
}) {
  const selection = presetSelection(preset.key, catalog);
  const priced = priceBox(selection, catalog);
  const items = catalog.items.filter((i) => selection.items.includes(i.handle));
  return (
    <li className="plan-row">
      <h3>{preset.name}</h3>
      <p className="muted">{preset.note}</p>
      <p className="plan-items">{items.map((i) => i.title).join(', ')}</p>
      <p className="plan-price">
        {priced ? formatCents(priced.totalCents) : '—'}
        {priced && (
          <s className="muted" aria-label={`was ${formatCents(priced.subtotalCents)}`}>
            {formatCents(priced.subtotalCents)}
          </s>
        )}
      </p>
      <button type="button" className="text-button" onClick={() => onStart(preset.key)}>
        Start with the {preset.name.toLowerCase()}
      </button>
    </li>
  );
}

function QuickAdd({selection, disabled}: {selection: BoxSelection; disabled: boolean}) {
  const fetcher = useFetcher<CartActionData>({key: 'add-box-quick'});
  return (
    <fetcher.Form method="post" action="/cart" className="quick-add">
      <input type="hidden" name="intent" value="add" />
      <input type="hidden" name="pet" value={selection.pet} />
      {selection.size && <input type="hidden" name="size" value={selection.size} />}
      {selection.items.map((handle) => (
        <input key={handle} type="hidden" name="item" value={handle} />
      ))}
      <input type="hidden" name="plan" value={selection.planId} />
      <button
        type="submit"
        className="ribbon-button"
        disabled={disabled || fetcher.state !== 'idle'}
        aria-busy={fetcher.state !== 'idle' || undefined}
      >
        {fetcher.state !== 'idle' ? 'Adding…' : 'Add box to cart'}
      </button>
      <AddBoxStatus state={fetcher.state} data={fetcher.data} />
    </fetcher.Form>
  );
}


import {useEffect, useMemo, useRef, useState} from 'react';
import type {ShouldRevalidateFunction} from 'react-router';
import type {Route} from './+types/build';
import {
  parseBoxSelection,
  presetSelection,
  priceBox,
  readyMadeFor,
  type BoxSelection,
  type PresetKey,
} from '~/lib/box';
import {getCatalog} from '~/lib/catalog';
import {BoxBuilder} from '~/components/BoxBuilder';

export const meta: Route.MetaFunction = () => [
  {title: 'Build your box · Snoutbox'},
  {
    name: 'description',
    content: 'Choose what goes in your dog or cat box and how often it arrives. 10% off every box.',
  },
];

// Adding to the cart must not reset the box being built.
export const shouldRevalidate: ShouldRevalidateFunction = ({formMethod, defaultShouldRevalidate}) =>
  formMethod ? false : defaultShouldRevalidate;

const PRESETS: PresetKey[] = ['small-dog', 'big-dog', 'cat'];

export async function loader({context, request}: Route.LoaderArgs) {
  const catalog = await getCatalog(context.env, context.storefront);
  const params = new URL(request.url).searchParams;

  let initial: BoxSelection;
  const preset = params.get('preset') as PresetKey | null;
  if (preset && PRESETS.includes(preset)) {
    initial = presetSelection(preset, catalog);
  } else if (params.has('plan')) {
    const parsed = parseBoxSelection(params, catalog);
    initial = parsed.ok ? parsed.selection : readyMadeFor('dog', 'm', catalog);
  } else {
    const pet = params.get('pet') === 'cat' ? 'cat' : 'dog';
    initial = readyMadeFor(pet, pet === 'dog' ? 'm' : null, catalog);
  }
  return {catalog, initial};
}

function toParams(selection: BoxSelection) {
  const params = new URLSearchParams({pet: selection.pet, plan: selection.planId});
  if (selection.size) params.set('size', selection.size);
  for (const item of selection.items) {
    params.append('item', item);
    const count = selection.qty?.[item] ?? 1;
    if (count > 1) params.set(`qty.${item}`, String(count));
  }
  return params;
}

export default function Build({loaderData}: Route.ComponentProps) {
  const {catalog} = loaderData;
  const [selection, setSelection] = useState<BoxSelection>(loaderData.initial);
  const priced = useMemo(() => priceBox(selection, catalog), [selection, catalog]);

  // A new link (such as the header's Dog box / Cat box) resets the builder.
  useEffect(() => setSelection(loaderData.initial), [loaderData.initial]);

  // Keep the box in the address so a refresh or a shared link restores it.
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

  return (
    <div className="build-page page-pad">
      <header className="build-head">
        <h1>Build your box</h1>
        <p>Start from our pick or an empty box. Take up to 3 of anything.</p>
      </header>
      <BoxBuilder catalog={catalog} selection={selection} priced={priced} onChange={setSelection} />
    </div>
  );
}

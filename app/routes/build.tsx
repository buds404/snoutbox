import {useEffect, useMemo, useRef, useState} from 'react';
import {data, type ShouldRevalidateFunction} from 'react-router';
import type {Route} from './+types/build';
import {
  emptySelection,
  isPresetKey,
  parseBoxSelection,
  presetSelection,
  priceBox,
  selectionFields,
  type BoxSelection,
} from '~/lib/box';
import {getCatalog} from '~/lib/catalog';
import type {Pet} from '~/lib/catalog/types';
import {getCart} from '~/lib/cart';
import {BoxBuilder} from '~/components/BoxBuilder';

export const meta: Route.MetaFunction = ({data}) => [
  {title: `${data?.editingId ? 'Edit your box' : 'Build your box'} · Snoutbox`},
  {
    name: 'description',
    content:
      'Put any mix of dog and cat care in one box, choose pack sizes and how often it arrives. 10% off every box.',
  },
];

// Adding to the cart must not reset the box being built.
export const shouldRevalidate: ShouldRevalidateFunction = ({formMethod, defaultShouldRevalidate}) =>
  formMethod ? false : defaultShouldRevalidate;

export async function loader({context, request}: Route.LoaderArgs) {
  const catalog = await getCatalog(context.env, context.storefront);
  const params = new URL(request.url).searchParams;
  const pet = params.get('pet');
  const filter: Pet | 'all' = pet === 'dog' || pet === 'cat' ? pet : 'all';

  // Editing a box already in the cart.
  const editId = params.get('edit');
  if (editId && editId.length <= 64) {
    const cart = await getCart(context, catalog).get();
    const box = cart.boxes.find((b) => b.id === editId);
    if (box) {
      return data(
        {catalog, initial: box.box.selection, editingId: editId, filter},
        {headers: {'Cache-Control': 'private, no-store'}},
      );
    }
  }

  let initial: BoxSelection = emptySelection(catalog);
  const preset = params.get('preset');
  if (isPresetKey(preset)) {
    initial = presetSelection(preset, catalog);
  } else if (params.has('item')) {
    if (!params.has('plan')) params.set('plan', catalog.plans[0]!.id);
    const parsed = parseBoxSelection(params, catalog);
    if (parsed.ok) initial = parsed.selection;
  }
  return {catalog, initial, editingId: null, filter};
}

export default function Build({loaderData}: Route.ComponentProps) {
  const {catalog, editingId, filter} = loaderData;
  const [selection, setSelection] = useState<BoxSelection>(loaderData.initial);
  const priced = useMemo(() => priceBox(selection, catalog), [selection, catalog]);

  // A new link (such as a ready-made box's Customise) resets the builder.
  useEffect(() => setSelection(loaderData.initial), [loaderData.initial]);

  // Keep the box in the address so a refresh or a shared link restores it.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const params = selection.items.length ? selectionFields(selection) : new URLSearchParams();
    if (editingId) params.set('edit', editingId);
    const url = new URL(window.location.href);
    url.search = params.toString();
    window.history.replaceState(window.history.state, '', url);
  }, [selection, editingId]);

  return (
    <div className="build-page page-pad">
      <header className="build-head">
        <h1>{editingId ? 'Edit your box' : 'Build your box'}</h1>
        <p>
          {editingId
            ? 'Change sizes, counts or items, then save.'
            : 'Mix anything for your dog, your cat or both. Pick a size and take up to 3 of each.'}
        </p>
      </header>
      <BoxBuilder
        catalog={catalog}
        selection={selection}
        priced={priced}
        onChange={setSelection}
        editingId={editingId}
        initialFilter={filter}
      />
    </div>
  );
}

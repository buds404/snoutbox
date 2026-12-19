import {Link} from 'react-router';
import type {CartActionData} from '~/routes/cart';

/** Spoken and visible result of an add-to-cart request. */
export function AddBoxStatus({
  state,
  data,
}: {
  state: 'idle' | 'submitting' | 'loading';
  data: CartActionData | undefined;
}) {
  let content: React.ReactNode = null;
  if (state !== 'idle') content = 'Adding your box…';
  else if (data?.ok) {
    content = (
      <>
        Box added. <Link to="/cart">Open the cart</Link>
      </>
    );
  } else if (data && !data.ok) content = data.error;

  return (
    <p className="add-status" role="status" data-error={data?.ok === false || undefined}>
      {content}
    </p>
  );
}

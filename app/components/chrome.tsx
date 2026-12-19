import {Link, NavLink, useLocation} from 'react-router';
import {PHOTOS} from '~/lib/photos';

export function SiteHeader({cartCount}: {cartCount: number}) {
  // On the home page the header sits on top of the photograph.
  const overPhoto = useLocation().pathname === '/';
  return (
    <header className={overPhoto ? 'site-header over-photo' : 'site-header'}>
      <nav aria-label="Main" className="site-nav wrap">
        <Link to="/" rel="home" className="wordmark" prefetch="intent">
          snoutbox
        </Link>
        <span className="site-links">
          <Link to="/#how">What’s in it</Link>
          <Link to="/#build">Build a box</Link>
          <Link to="/#faq">Questions</Link>
        </span>
        <NavLink to="/cart" className="cart-link" prefetch="intent">
          Cart
          <span className="cart-count" aria-label={`${cartCount} ${cartCount === 1 ? 'box' : 'boxes'}`}>
            {cartCount}
          </span>
        </NavLink>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <p className="wordmark">snoutbox</p>
        <div>
          <p>
            Snoutbox is a concept brand and storefront built for a portfolio. Products and prices
            are samples, and no orders are taken.
          </p>
          <p>
            Built with Shopify Hydrogen, React Router and TypeScript. Type is Schibsted Grotesk
            under the SIL Open Font License.
          </p>
          <p>
            Photographs are CC0 from Wikimedia Commons, by{' '}
            {Object.values(PHOTOS).map((photo, i, all) => (
              <span key={photo.page}>
                <a href={photo.page} rel="noopener noreferrer">
                  {photo.by}
                </a>
                {i < all.length - 2 ? ', ' : i === all.length - 2 ? ' and ' : '.'}
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}

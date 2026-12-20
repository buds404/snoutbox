import {Link, NavLink} from 'react-router';
import {PHOTOS} from '~/lib/photos';

const NAV = [
  {to: '/build?pet=dog', label: 'Dog box'},
  {to: '/build?pet=cat', label: 'Cat box'},
  {to: '/#how', label: 'How it works'},
  {to: '/#faq', label: 'FAQ'},
];

export function SiteHeader({cartCount}: {cartCount: number}) {
  return (
    <header className="site-header">
      <p className="announce">10% off every subscription box. Skip or pause any time.</p>
      <nav aria-label="Main" className="site-nav">
        <details className="menu">
          <summary aria-label="Menu">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 7h18M3 12h18M3 17h18" />
            </svg>
          </summary>
          <ul>
            {NAV.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </details>
        <ul className="nav-links">
          {NAV.map((link) => (
            <li key={link.to}>
              <Link to={link.to} prefetch="intent">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/" rel="home" className="wordmark" prefetch="intent">
          snoutbox
        </Link>
        <NavLink to="/cart" className="cart-link" prefetch="intent">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" />
            <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
          </svg>
          <span className="visually-hidden">Cart</span>
          {cartCount > 0 && (
            <>
              <span className="visually-hidden">, </span>
              <span className="cart-count">{cartCount}</span>
              <span className="visually-hidden">{cartCount === 1 ? ' box' : ' boxes'}</span>
            </>
          )}
        </NavLink>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <p className="wordmark">snoutbox</p>
        <ul>
          <li>
            <Link to="/build?pet=dog">Build a dog box</Link>
          </li>
          <li>
            <Link to="/build?pet=cat">Build a cat box</Link>
          </li>
          <li>
            <Link to="/#faq">FAQ</Link>
          </li>
          <li>
            <Link to="/cart">Cart</Link>
          </li>
        </ul>
      </div>
      <div className="footer-notes">
        <p>
          Snoutbox is a concept store built for a portfolio. Products and prices are samples and
          no orders are taken. Built with Shopify Hydrogen, React Router and TypeScript.
        </p>
        <p>
          Type: Schibsted Grotesk (SIL Open Font License). Pet photos: CC0 on Wikimedia Commons, by{' '}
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
    </footer>
  );
}

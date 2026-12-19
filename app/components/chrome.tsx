import {Link, NavLink} from 'react-router';

export function SiteHeader({cartCount}: {cartCount: number}) {
  return (
    <header className="site-header">
      <nav aria-label="Main" className="site-nav">
        <Link to="/" rel="home" className="wordmark" prefetch="intent">
          snoutbox
        </Link>
        <span className="site-links">
          <Link to="/#how">How it works</Link>
          <Link to="/#build">Build a box</Link>
          <Link to="/#plans">Plans</Link>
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
      <p className="wordmark">snoutbox</p>
      <p>
        Snoutbox is a concept brand and storefront built for a portfolio. Products and
        prices are samples, and no orders are taken.
      </p>
      <p>
        Built with Shopify Hydrogen, React Router and TypeScript. Type is Alfa Slab
        One and Familjen Grotesk, both under the SIL Open Font License.
      </p>
    </footer>
  );
}

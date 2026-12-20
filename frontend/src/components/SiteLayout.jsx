import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function SiteLayout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="site">
      <header className="site-header">
        <Link to="/" className="brand">Dastarkhwan</Link>
        <nav aria-label="Main">
          <NavLink to="/menu" data-testid="nav-menu">Menu</NavLink>
          {user && <NavLink to="/my-orders" data-testid="nav-orders">My orders</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin" data-testid="nav-admin">Admin</NavLink>}
          {user ? (
            <button className="link" onClick={logout} data-testid="logout">Log out</button>
          ) : (
            <NavLink to="/login" data-testid="nav-login">Log in</NavLink>
          )}
          <NavLink to="/cart" className="cart-link" data-testid="nav-cart">
            Cart <span className="count" data-testid="cart-count">{count}</span>
          </NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="tile-band" />
        <div className="footer-row">
          <span className="brand">Dastarkhwan</span>
          <span>Cash or card on delivery</span>
          <span data-testid="app-version">Version {import.meta.env.VITE_APP_VERSION || "dev"}</span>
        </div>
      </footer>
    </div>
  );
}

import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminLayout() {
  const { logout } = useAuth();
  return (
    <div className="admin">
      <aside>
        <Link to="/" className="brand">Dastarkhwan</Link>
        <nav aria-label="Admin">
          <NavLink to="/admin" end>Overview</NavLink>
          <NavLink to="/admin/orders">Orders</NavLink>
          <NavLink to="/admin/menu">Menu</NavLink>
          <NavLink to="/admin/categories">Categories</NavLink>
          <NavLink to="/admin/users">Users</NavLink>
        </nav>
        <div className="aside-end">
          <Link to="/">View site</Link>
          <button className="link" onClick={logout} data-testid="logout">Log out</button>
        </div>
      </aside>
      <main><Outlet /></main>
    </div>
  );
}

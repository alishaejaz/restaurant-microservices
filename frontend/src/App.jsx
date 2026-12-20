import { Link, Route, Routes } from "react-router-dom";
import SiteLayout from "./components/SiteLayout";
import RequireAuth from "./components/RequireAuth";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Cart from "./pages/Cart";
import MyOrders from "./pages/MyOrders";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminLayout from "./admin/AdminLayout";
import Dashboard from "./admin/Dashboard";
import ManageMenu from "./admin/ManageMenu";
import ManageCategories from "./admin/ManageCategories";
import ManageOrders from "./admin/ManageOrders";
import ManageUsers from "./admin/ManageUsers";

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="menu" element={<Menu />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route element={<RequireAuth />}>
          <Route path="cart" element={<Cart />} />
          <Route path="my-orders" element={<MyOrders />} />
        </Route>
        <Route
          path="*"
          element={
            <div className="page empty">
              <h1>This page does not exist</h1>
              <Link className="btn" to="/menu">Go to the menu</Link>
            </div>
          }
        />
      </Route>

      <Route element={<RequireAuth role="admin" />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<ManageOrders />} />
          <Route path="menu" element={<ManageMenu />} />
          <Route path="categories" element={<ManageCategories />} />
          <Route path="users" element={<ManageUsers />} />
        </Route>
      </Route>
    </Routes>
  );
}

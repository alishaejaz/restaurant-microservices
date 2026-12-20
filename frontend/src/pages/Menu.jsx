import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Plate from "../components/Plate";
import Stepper from "../components/Stepper";
import { LoadError, Loading } from "../components/Feedback";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { rupees } from "../utils/format";
import { useFetch } from "../utils/useFetch";

function Dish({ dish }) {
  const { user } = useAuth();
  const cart = useCart();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const quantity = cart.quantityOf(dish._id);

  const run = async (action) => {
    if (!user) return navigate("/login", { state: { from: "/menu" } });
    setBusy(true);
    await action();
    setBusy(false);
  };

  return (
    <li className={`dish ${dish.isAvailable ? "" : "sold-out"}`} data-testid="dish">
      <Plate image={dish.image} alt={dish.name} />
      <div className="dish-text">
        <h3>{dish.name}</h3>
        <p>{dish.description}</p>
        <div className="dish-buy">
          <strong>{rupees(dish.price)}</strong>
          {!dish.isAvailable ? (
            <span className="sold-out-note">Sold out</span>
          ) : quantity ? (
            <Stepper
              quantity={quantity}
              name={dish.name}
              busy={busy}
              onChange={(next) => run(() => cart.setQuantity(dish._id, next))}
            />
          ) : (
            <button className="btn small" disabled={busy} data-testid="add-to-cart" onClick={() => run(() => cart.add(dish._id))}>
              Add to cart
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

export default function Menu() {
  const menu = useFetch("/menu");
  const categories = useFetch("/categories");
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const selected = params.get("category") || "";

  if (menu.error && !menu.data) return <div className="page"><LoadError message={menu.error} onRetry={menu.reload} /></div>;
  if (!menu.data) return <div className="page"><Loading what="the menu" /></div>;

  const words = search.trim().toLowerCase();
  const dishes = menu.data.menuItems.filter(
    (dish) =>
      (!selected || dish.category?._id === selected) &&
      (!words || `${dish.name} ${dish.description}`.toLowerCase().includes(words)),
  );
  const list = categories.data?.categories || [];

  return (
    <div className="page">
      <div className="page-head">
        <h1>Menu</h1>
        <input
          type="search"
          aria-label="Search dishes"
          placeholder="Search dishes"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-testid="search"
        />
      </div>

      <div className="filters" role="group" aria-label="Filter by category">
        {[{ _id: "", name: "Everything" }, ...list].map((category) => (
          <button
            key={category._id}
            aria-pressed={selected === category._id}
            onClick={() => setParams(category._id ? { category: category._id } : {})}
          >
            {category.name}
          </button>
        ))}
      </div>

      {dishes.length ? (
        <ul className="dishes">{dishes.map((dish) => <Dish key={dish._id} dish={dish} />)}</ul>
      ) : (
        <div className="empty">
          <p>No dishes match. Try another word or category.</p>
          <button className="btn outline" onClick={() => { setSearch(""); setParams({}); }}>Show everything</button>
        </div>
      )}
    </div>
  );
}

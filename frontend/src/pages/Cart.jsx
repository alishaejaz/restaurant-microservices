import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import Plate from "../components/Plate";
import Stepper from "../components/Stepper";
import { LoadError, Loading } from "../components/Feedback";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { cartTotal, errorMessage, rupees } from "../utils/format";

export default function Cart() {
  const { items, status, refresh, setQuantity } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [deliveryAddress, setAddress] = useState("");
  const [paymentMethod, setPayment] = useState("Cash on Delivery");
  const [busy, setBusy] = useState(false);

  if (status === "error") return <div className="page"><LoadError message="Your cart could not be loaded." onRetry={refresh} /></div>;
  if (status === "loading" && !items.length) return <div className="page"><Loading what="your cart" /></div>;
  if (!items.length) {
    return (
      <div className="page empty" data-testid="empty-cart">
        <h1>Your cart is empty</h1>
        <p>Add a dish from the menu and it will show up here.</p>
        <Link className="btn" to="/menu">Go to the menu</Link>
      </div>
    );
  }

  const change = async (id, quantity) => {
    setBusy(true);
    await setQuantity(id, quantity);
    setBusy(false);
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/orders/place-order", { deliveryAddress, paymentMethod });
      toast("Order placed");
      navigate("/my-orders");
      refresh();
    } catch (error) {
      toast(errorMessage(error), "error");
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="page-head"><h1>Your cart</h1></div>
      <div className="cart">
        <ul className="cart-lines">
          {items.map(({ menuItem, quantity }) => (
            <li key={menuItem._id} data-testid="cart-line">
              <Plate image={menuItem.image} />
              <div>
                <h3>{menuItem.name}</h3>
                <p>{menuItem.isAvailable ? `${rupees(menuItem.price)} each` : "Not available. Remove it to continue."}</p>
              </div>
              <Stepper quantity={quantity} name={menuItem.name} busy={busy} onChange={(next) => change(menuItem._id, next)} />
              <strong>{rupees(menuItem.price * quantity)}</strong>
              <button className="link" disabled={busy} data-testid="remove" aria-label={`Remove ${menuItem.name}`} onClick={() => change(menuItem._id, 0)}>
                Remove
              </button>
            </li>
          ))}
        </ul>

        <form className="checkout" onSubmit={placeOrder}>
          <h2>Delivery</h2>
          <label>
            Address
            <textarea rows="3" required value={deliveryAddress} onChange={(e) => setAddress(e.target.value)} placeholder="House, street, area, city" data-testid="address" />
          </label>
          <fieldset>
            <legend>Payment</legend>
            {[["Cash on Delivery", "Cash on delivery"], ["Card", "Card on delivery"]].map(([value, label]) => (
              <label className="radio" key={value}>
                <input type="radio" name="payment" checked={paymentMethod === value} onChange={() => setPayment(value)} />
                {label}
              </label>
            ))}
          </fieldset>
          <p className="total">Total <strong data-testid="cart-total">{rupees(cartTotal(items))}</strong></p>
          <button className="btn wide" disabled={busy} data-testid="place-order">Place order</button>
        </form>
      </div>
    </div>
  );
}

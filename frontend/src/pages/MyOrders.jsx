import { Link } from "react-router-dom";
import { LoadError, Loading } from "../components/Feedback";
import { ORDER_STEPS, dateTime, orderCode, rupees } from "../utils/format";
import { useFetch } from "../utils/useFetch";

function Progress({ status }) {
  if (status === "Cancelled") return <p className="cancelled" data-testid="order-status">Cancelled</p>;
  const current = ORDER_STEPS.indexOf(status);
  return (
    <ol className="progress">
      {ORDER_STEPS.map((step, i) => (
        <li
          key={step}
          className={i <= current ? "done" : ""}
          aria-current={i === current ? "step" : undefined}
          data-testid={i === current ? "order-status" : undefined}
        >
          {step}
        </li>
      ))}
    </ol>
  );
}

export default function MyOrders() {
  const { data, error, reload } = useFetch("/orders/my-orders");
  if (error) return <div className="page"><LoadError message={error} onRetry={reload} /></div>;
  if (!data) return <div className="page"><Loading what="your orders" /></div>;
  if (!data.orders.length) {
    return (
      <div className="page empty">
        <h1>No orders yet</h1>
        <p>When you place an order, you can follow it here.</p>
        <Link className="btn" to="/menu">Go to the menu</Link>
      </div>
    );
  }
  return (
    <div className="page">
      <div className="page-head">
        <h1>My orders</h1>
        <button className="btn outline small" onClick={reload}>Refresh</button>
      </div>
      <ul className="orders">
        {data.orders.map((order) => (
          <li key={order._id} data-testid="order">
            <header>
              <h2>Order {orderCode(order._id)}</h2>
              <span>{dateTime(order.createdAt)}</span>
              <strong>{rupees(order.totalPrice)}</strong>
            </header>
            <Progress status={order.status} />
            <p>{order.items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}</p>
            <p className="muted">To {order.deliveryAddress}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

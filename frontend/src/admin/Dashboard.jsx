import { Link } from "react-router-dom";
import { LoadError, Loading } from "../components/Feedback";
import { ORDER_STATUSES, dateTime, orderCode, rupees } from "../utils/format";
import { useFetch } from "../utils/useFetch";

export default function Dashboard() {
  const stats = useFetch("/orders/stats");
  const recent = useFetch("/orders");
  const error = stats.error || recent.error;
  if (error) return <LoadError message={error} onRetry={() => { stats.reload(); recent.reload(); }} />;
  if (!stats.data || !recent.data) return <Loading what="the overview" />;

  const { orders, revenue, byStatus } = stats.data;
  const most = Math.max(1, ...Object.values(byStatus));
  return (
    <>
      <h1>Overview</h1>
      <p className="lead" data-testid="summary">
        {orders} {orders === 1 ? "order" : "orders"} so far, {byStatus.Pending} waiting to be accepted.
        Delivered orders have brought in {rupees(revenue)}.
      </p>
      <div className="overview">
        <section className="panel">
          <h2>Orders by status</h2>
          <dl className="bars">
            {ORDER_STATUSES.map((status) => (
              <div key={status}>
                <dt>{status}</dt>
                <dd><i style={{ width: `${(byStatus[status] / most) * 100}%` }} /></dd>
                <dd>{byStatus[status]}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="panel">
          <h2>Latest orders</h2>
          {recent.data.orders.length ? (
            <ul className="latest">
              {recent.data.orders.slice(0, 6).map((order) => (
                <li key={order._id}>
                  <strong>{order.customer?.name || orderCode(order._id)}</strong>
                  <span>{dateTime(order.createdAt)}</span>
                  <span>{rupees(order.totalPrice)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>No orders yet.</p>
          )}
          <Link to="/admin/orders">Manage all orders</Link>
        </section>
      </div>
    </>
  );
}

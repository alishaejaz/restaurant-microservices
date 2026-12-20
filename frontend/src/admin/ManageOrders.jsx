import { api } from "../api";
import { LoadError, Loading } from "../components/Feedback";
import { useToast } from "../context/ToastContext";
import { ORDER_STATUSES, dateTime, errorMessage, orderCode, rupees } from "../utils/format";
import { useFetch } from "../utils/useFetch";

export default function ManageOrders() {
  const { data, error, reload } = useFetch("/orders");
  const toast = useToast();
  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return <Loading what="orders" />;

  const setStatus = async (order, status) => {
    try {
      await api.put(`/orders/${order._id}/status`, { status });
      toast(`Order ${orderCode(order._id)}: ${status}`);
    } catch (err) {
      toast(errorMessage(err), "error");
    }
    reload();
  };

  return (
    <>
      <div className="page-head">
        <h1>Orders</h1>
        <button className="btn outline small" onClick={reload}>Refresh</button>
      </div>
      {data.orders.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Dishes</th><th className="num">Total</th><th>Status</th></tr></thead>
            <tbody>
              {data.orders.map((order) => (
                <tr key={order._id} data-testid="order-row">
                  <td><strong>{orderCode(order._id)}</strong><small>{dateTime(order.createdAt)}</small></td>
                  <td>{order.customer?.name}<small>{order.customer?.phone}</small><small>{order.deliveryAddress}</small></td>
                  <td>{order.items.map((i) => `${i.quantity} × ${i.name}`).join(", ")}</td>
                  <td className="num">{rupees(order.totalPrice)}</td>
                  <td>
                    <select aria-label={`Status of order ${orderCode(order._id)}`} value={order.status} onChange={(e) => setStatus(order, e.target.value)} data-testid="status-select">
                      {ORDER_STATUSES.map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No orders yet. New ones will appear here.</p>
      )}
    </>
  );
}

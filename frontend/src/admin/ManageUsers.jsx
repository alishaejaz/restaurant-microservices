import { api } from "../api";
import { LoadError, Loading } from "../components/Feedback";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { errorMessage } from "../utils/format";
import { useFetch } from "../utils/useFetch";

export default function ManageUsers() {
  const { data, error, reload } = useFetch("/users");
  const { user: me } = useAuth();
  const toast = useToast();
  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return <Loading what="users" />;

  const run = async (request, done) => {
    try {
      await request();
      toast(done);
    } catch (err) {
      toast(errorMessage(err), "error");
    }
    reload();
  };

  return (
    <>
      <div className="page-head"><h1>Users</h1></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Contact</th><th>Role</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {data.users.map((user) => {
              const self = user._id === me._id;
              return (
                <tr key={user._id}>
                  <td><strong>{user.name}</strong>{self && <small>This is you</small>}</td>
                  <td>{user.email}<small>{user.phone}</small></td>
                  <td>
                    <select aria-label={`Role of ${user.name}`} disabled={self} value={user.role} onChange={(e) => run(() => api.put(`/users/${user._id}`, { role: e.target.value }), "Role changed")}>
                      <option value="customer">Customer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="actions">
                    {!self && (
                      <button className="link danger" aria-label={`Delete ${user.name}`} onClick={() => window.confirm(`Delete the account of ${user.name}?`) && run(() => api.delete(`/users/${user._id}`), "User deleted")}>Delete</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

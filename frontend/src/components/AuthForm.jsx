import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { errorMessage } from "../utils/format";

// Shared by the login and register pages
export default function AuthForm({ title, button, fields, onSubmit, children }) {
  const [form, setForm] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { state } = useLocation();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const user = await onSubmit(form);
      const isAdmin = user.role === "admin";
      // Go back to the page that asked for a login, unless it is an admin page and this is a customer.
      const from = !isAdmin && state?.from?.startsWith("/admin") ? null : state?.from;
      navigate(from || (isAdmin ? "/admin" : "/menu"), { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-tiles" />
      <form onSubmit={submit}>
        <h1>{title}</h1>
        {fields.map(({ name, label, ...input }) => (
          <label key={name}>
            {label}
            <input name={name} {...input} value={form[name] || ""} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
          </label>
        ))}
        {error && <p className="form-error" role="alert" data-testid="form-error">{error}</p>}
        <button className="btn wide" disabled={busy} data-testid="submit">{button}</button>
        <p>{children}</p>
      </form>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { errorMessage } from "../utils/format";

// A pop-up form for adding or editing. "fields" describes the inputs.
export default function EditDialog({ title, button, fields, initial, onSave, onClose }) {
  const ref = useRef();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSave(form);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <form onSubmit={submit}>
        <h2>{title}</h2>
        {fields.map(({ name, label, type = "text", options, ...rest }) => {
          const props = { name, ...rest, value: form[name] ?? "", onChange: (e) => setForm({ ...form, [name]: e.target.value }) };
          if (type === "checkbox") {
            return (
              <label className="radio" key={name}>
                <input type="checkbox" name={name} checked={!!form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.checked })} />
                {label}
              </label>
            );
          }
          return (
            <label key={name}>
              {label}
              {type === "textarea" ? <textarea rows="3" {...props} /> : options ? (
                <select {...props}>
                  <option value="" disabled>Choose one</option>
                  {options.map((o) => <option key={o._id} value={o._id}>{o.name}</option>)}
                </select>
              ) : <input type={type} {...props} />}
            </label>
          );
        })}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-buttons">
          <button type="button" className="btn outline" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy} data-testid="save">{button}</button>
        </div>
      </form>
    </dialog>
  );
}

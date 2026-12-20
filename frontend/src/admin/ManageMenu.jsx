import { useState } from "react";
import { api } from "../api";
import EditDialog from "./EditDialog";
import Plate from "../components/Plate";
import { LoadError, Loading } from "../components/Feedback";
import { useToast } from "../context/ToastContext";
import { errorMessage, rupees } from "../utils/format";
import { useFetch } from "../utils/useFetch";

const blank = { name: "", description: "", price: "", image: "", category: "", isAvailable: true };

export default function ManageMenu() {
  const menu = useFetch("/menu");
  const categories = useFetch("/categories");
  const toast = useToast();
  const [editing, setEditing] = useState(null);

  const error = menu.error || categories.error;
  if (error) return <LoadError message={error} onRetry={() => { menu.reload(); categories.reload(); }} />;
  if (!menu.data || !categories.data) return <Loading what="the menu" />;

  const fields = [
    { name: "name", label: "Name", required: true },
    { name: "description", label: "Description", type: "textarea", required: true },
    { name: "price", label: "Price in rupees", type: "number", min: 0, required: true },
    { name: "category", label: "Category", options: categories.data.categories, required: true },
    { name: "image", label: "Photo (file name or link)", placeholder: "biryani.jpg" },
    { name: "isAvailable", label: "Customers can order it", type: "checkbox" },
  ];

  const save = async (form) => {
    if (form._id) await api.put(`/menu/${form._id}`, form);
    else await api.post("/menu", form);
    toast(form._id ? "Dish saved" : "Dish added");
    setEditing(null);
    menu.reload();
  };

  const remove = async (dish) => {
    if (!window.confirm(`Delete ${dish.name} from the menu?`)) return;
    try {
      await api.delete(`/menu/${dish._id}`);
      toast("Dish deleted");
    } catch (err) {
      toast(errorMessage(err), "error");
    }
    menu.reload();
  };

  return (
    <>
      <div className="page-head">
        <h1>Menu</h1>
        <button className="btn small" onClick={() => setEditing(blank)} data-testid="add-dish">Add dish</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Dish</th><th>Category</th><th className="num">Price</th><th>Availability</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {menu.data.menuItems.map((dish) => (
              <tr key={dish._id} data-testid="dish-row">
                <td><div className="with-plate"><Plate image={dish.image} /><strong>{dish.name}</strong></div></td>
                <td>{dish.category?.name || "None"}</td>
                <td className="num">{rupees(dish.price)}</td>
                <td className={dish.isAvailable ? "" : "warn"}>{dish.isAvailable ? "Available" : "Sold out"}</td>
                <td className="actions">
                  <button className="link" aria-label={`Edit ${dish.name}`} onClick={() => setEditing({ ...dish, category: dish.category?._id || "" })}>Edit</button>
                  <button className="link danger" aria-label={`Delete ${dish.name}`} onClick={() => remove(dish)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <EditDialog title={editing._id ? "Edit dish" : "Add a dish"} button={editing._id ? "Save dish" : "Add dish"} fields={fields} initial={editing} onSave={save} onClose={() => setEditing(null)} />
      )}
    </>
  );
}

import { useState } from "react";
import { api } from "../api";
import EditDialog from "./EditDialog";
import Plate from "../components/Plate";
import { LoadError, Loading } from "../components/Feedback";
import { useToast } from "../context/ToastContext";
import { errorMessage } from "../utils/format";
import { useFetch } from "../utils/useFetch";

const fields = [
  { name: "name", label: "Name", required: true },
  { name: "description", label: "Description" },
  { name: "image", label: "Photo (file name or link)", placeholder: "desi.jpg" },
];

export default function ManageCategories() {
  const { data, error, reload } = useFetch("/categories");
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return <Loading what="categories" />;

  const save = async (form) => {
    if (form._id) await api.put(`/categories/${form._id}`, form);
    else await api.post("/categories", form);
    toast(form._id ? "Category saved" : "Category added");
    setEditing(null);
    reload();
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete the category ${category.name}?`)) return;
    try {
      await api.delete(`/categories/${category._id}`);
      toast("Category deleted");
    } catch (err) {
      toast(errorMessage(err), "error");
    }
    reload();
  };

  return (
    <>
      <div className="page-head">
        <h1>Categories</h1>
        <button className="btn small" onClick={() => setEditing({ name: "", description: "", image: "" })}>Add category</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Category</th><th>Description</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {data.categories.map((category) => (
              <tr key={category._id}>
                <td><div className="with-plate"><Plate image={category.image} /><strong>{category.name}</strong></div></td>
                <td>{category.description}</td>
                <td className="actions">
                  <button className="link" aria-label={`Edit ${category.name}`} onClick={() => setEditing(category)}>Edit</button>
                  <button className="link danger" aria-label={`Delete ${category.name}`} onClick={() => remove(category)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <EditDialog title={editing._id ? "Edit category" : "Add a category"} button={editing._id ? "Save category" : "Add category"} fields={fields} initial={editing} onSave={save} onClose={() => setEditing(null)} />
      )}
    </>
  );
}

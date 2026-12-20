import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";
import { errorMessage } from "../utils/format";

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  const refresh = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    setStatus("loading");
    try {
      setItems((await api.get("/cart")).data.items);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Every cart change returns the new cart.
  const change = async (request) => {
    try {
      setItems((await request()).data.items);
      setStatus("ready");
      return true;
    } catch (error) {
      toast(errorMessage(error), "error");
      return false;
    }
  };

  const value = {
    items,
    status,
    refresh,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    quantityOf: (id) => items.find((item) => item.menuItem._id === id)?.quantity || 0,
    add: (menuItemId) => change(() => api.post("/cart/add", { menuItemId, quantity: 1 })),
    setQuantity: (menuItemId, quantity) =>
      quantity < 1
        ? change(() => api.delete("/cart/remove", { data: { menuItemId } }))
        : change(() => api.put("/cart/update", { menuItemId, quantity })),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const rupees = (amount) => `Rs.\u00a0${Number(amount || 0).toLocaleString("en-PK")}`;

export const imageUrl = (image) => {
  if (!image) return "/favicon.svg";
  return /^https?:\/\//.test(image) ? image : `/images/${image}`;
};

export const cartTotal = (items) =>
  items.reduce((sum, { menuItem, quantity }) => sum + menuItem.price * quantity, 0);

export const orderCode = (id) => `#${String(id).slice(-6).toUpperCase()}`;

export const dateTime = (value) =>
  new Date(value).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" });

export const errorMessage = (error) =>
  error.response?.data?.message ||
  (error.response
    ? "The server could not handle that. Try again in a moment."
    : "Cannot reach the server. Check your connection and try again.");

export const ORDER_STEPS = ["Pending", "Accepted", "Preparing", "Out for Delivery", "Delivered"];
export const ORDER_STATUSES = [...ORDER_STEPS, "Cancelled"];

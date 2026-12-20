const { HttpError } = require("./errors");

// Turns cart lines into order lines using the menu's current prices.
exports.buildOrder = (cartItems, dishes) => {
  const items = cartItems.map(({ menuItem, quantity }) => {
    const dish = dishes.get(String(menuItem));
    if (!dish) throw new HttpError(409, "A dish in your cart is no longer on the menu. Remove it to continue.");
    if (!dish.isAvailable) throw new HttpError(409, `${dish.name} is sold out. Remove it to continue.`);
    return { menuItem, name: dish.name, price: dish.price, quantity };
  });
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { items, totalPrice };
};

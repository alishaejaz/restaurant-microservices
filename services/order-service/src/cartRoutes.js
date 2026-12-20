const express = require("express");
const Cart = require("./models/Cart");
const { protect } = require("./auth");
const { HttpError } = require("./errors");
const { getDishes } = require("./menuClient");

const router = express.Router();
router.use(protect);

const readQuantity = (value) => {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
    throw new HttpError(400, "Quantity must be a whole number from 1 to 50");
  }
  return quantity;
};

// Sends the cart back with each dish's details filled in from menu-service
async function sendCart(req, res) {
  const cart = await Cart.findOne({ user: req.user.id });
  const lines = cart ? cart.items : [];
  const dishes = await getDishes(lines.map((line) => String(line.menuItem)));
  const items = lines.map((line) => ({
    quantity: line.quantity,
    menuItem: dishes.get(String(line.menuItem)) || {
      _id: line.menuItem,
      name: "No longer on the menu",
      price: 0,
      isAvailable: false,
    },
  }));
  res.json({ success: true, items });
}

router.get("/", sendCart);

router.post("/add", async (req, res) => {
  const { menuItemId } = req.body || {};
  const quantity = readQuantity(req.body?.quantity ?? 1);
  const dish = (await getDishes([encodeURIComponent(menuItemId)])).get(String(menuItemId));
  if (!dish) throw new HttpError(404, "Dish not found");
  if (!dish.isAvailable) throw new HttpError(409, `${dish.name} is sold out`);

  const user = req.user.id;
  // Already in the cart? Increase it. Otherwise add a new line.
  const increase = () =>
    Cart.updateOne({ user, "items.menuItem": menuItemId }, { $inc: { "items.$.quantity": quantity } });
  if (!(await increase()).matchedCount) {
    await Cart.updateOne(
      { user },
      { $push: { items: { menuItem: menuItemId, quantity } } },
      { upsert: true },
    );
  }
  await sendCart(req, res);
});

router.put("/update", async (req, res) => {
  const quantity = readQuantity(req.body?.quantity);
  const result = await Cart.updateOne(
    { user: req.user.id, "items.menuItem": String(req.body.menuItemId) },
    { $set: { "items.$.quantity": quantity } },
  );
  if (!result.matchedCount) throw new HttpError(404, "That dish is not in your cart");
  await sendCart(req, res);
});

router.delete("/remove", async (req, res) => {
  await Cart.updateOne(
    { user: req.user.id },
    { $pull: { items: { menuItem: String(req.body?.menuItemId) } } },
  );
  await sendCart(req, res);
});

router.delete("/clear", async (req, res) => {
  await Cart.updateOne({ user: req.user.id }, { $set: { items: [] } });
  await sendCart(req, res);
});

module.exports = router;

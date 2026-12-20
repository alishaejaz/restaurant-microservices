const express = require("express");
const Order = require("./models/Order");
const Cart = require("./models/Cart");
const { protect, admin } = require("./auth");
const { HttpError } = require("./errors");
const { getDishes } = require("./menuClient");
const { getUser } = require("./userClient");
const { buildOrder } = require("./pricing");

const router = express.Router();
router.use(protect);

// ---------- Customer ----------

router.post("/place-order", async (req, res) => {
  const { deliveryAddress, paymentMethod } = req.body || {};
  if (typeof deliveryAddress !== "string" || !deliveryAddress.trim()) {
    throw new HttpError(400, "Enter a delivery address");
  }
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart || !cart.items.length) throw new HttpError(400, "Your cart is empty");

  // This one request needs both other services.
  const [customer, dishes] = await Promise.all([
    getUser(req.user.id),
    getDishes(cart.items.map((item) => String(item.menuItem))),
  ]);
  const { items, totalPrice } = buildOrder(cart.items, dishes);

  const order = await Order.create({
    user: req.user.id,
    customer: { name: customer.name, email: customer.email, phone: customer.phone },
    items,
    totalPrice,
    deliveryAddress,
    paymentMethod,
  });
  await Cart.updateOne({ user: req.user.id }, { $set: { items: [] } });

  res.status(201).json({ success: true, order });
});

router.get("/my-orders", async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

// ---------- Admin ----------

router.get("/", admin, async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).limit(200);
  res.json({ success: true, orders });
});

router.get("/stats", admin, async (req, res) => {
  const rows = await Order.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 }, total: { $sum: "$totalPrice" } } },
  ]);
  const byStatus = Object.fromEntries(Order.STATUSES.map((s) => [s, 0]));
  let revenue = 0;
  for (const row of rows) {
    byStatus[row._id] = row.count;
    if (row._id === "Delivered") revenue = row.total;
  }
  const orders = rows.reduce((sum, row) => sum + row.count, 0);
  res.json({ success: true, orders, revenue, byStatus });
});

router.get("/:id", admin, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, "Order not found");
  res.json({ success: true, order });
});

router.put("/:id/status", admin, async (req, res) => {
  const { status } = req.body || {};
  if (!Order.STATUSES.includes(status)) throw new HttpError(400, "Invalid status");
  const order = await Order.findByIdAndUpdate(req.params.id, { status }, { returnDocument: "after" });
  if (!order) throw new HttpError(404, "Order not found");
  res.json({ success: true, order });
});

module.exports = router;

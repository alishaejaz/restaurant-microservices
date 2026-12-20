const express = require("express");
const MenuItem = require("./models/MenuItem");
const { protect, admin } = require("./auth");
const { HttpError } = require("./errors");

const router = express.Router();
const fields = ({ name, description, price, image, category, isAvailable } = {}) => ({
  name,
  description,
  price,
  image,
  category,
  isAvailable,
});

router.get("/", async (req, res) => {
  const menuItems = await MenuItem.find().sort({ createdAt: 1 }).populate("category");
  res.json({ success: true, count: menuItems.length, menuItems });
});

router.get("/:id", async (req, res) => {
  const menuItem = await MenuItem.findById(req.params.id).populate("category");
  if (!menuItem) throw new HttpError(404, "Dish not found");
  res.json({ success: true, menuItem });
});

router.post("/", protect, admin, async (req, res) => {
  const menuItem = await MenuItem.create(fields(req.body));
  res.status(201).json({ success: true, menuItem });
});

router.put("/:id", protect, admin, async (req, res) => {
  const menuItem = await MenuItem.findByIdAndUpdate(req.params.id, fields(req.body), {
    returnDocument: "after",
    runValidators: true,
  });
  if (!menuItem) throw new HttpError(404, "Dish not found");
  res.json({ success: true, menuItem });
});

router.delete("/:id", protect, admin, async (req, res) => {
  if (!(await MenuItem.findByIdAndDelete(req.params.id))) throw new HttpError(404, "Dish not found");
  res.json({ success: true, message: "Dish deleted" });
});

module.exports = router;

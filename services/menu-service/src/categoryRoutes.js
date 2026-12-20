const express = require("express");
const Category = require("./models/Category");
const MenuItem = require("./models/MenuItem");
const { protect, admin } = require("./auth");
const { HttpError } = require("./errors");

const router = express.Router();
const fields = ({ name, image, description } = {}) => ({ name, image, description });

router.get("/", async (req, res) => {
  const categories = await Category.find().sort({ createdAt: 1 });
  res.json({ success: true, count: categories.length, categories });
});

router.get("/:id", async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new HttpError(404, "Category not found");
  res.json({ success: true, category });
});

router.post("/", protect, admin, async (req, res) => {
  const category = await Category.create(fields(req.body));
  res.status(201).json({ success: true, category });
});

router.put("/:id", protect, admin, async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, fields(req.body), {
    returnDocument: "after",
    runValidators: true,
  });
  if (!category) throw new HttpError(404, "Category not found");
  res.json({ success: true, category });
});

router.delete("/:id", protect, admin, async (req, res) => {
  const used = await MenuItem.countDocuments({ category: req.params.id });
  if (used) throw new HttpError(409, `Move or delete the ${used} dishes in this category first`);
  if (!(await Category.findByIdAndDelete(req.params.id))) {
    throw new HttpError(404, "Category not found");
  }
  res.json({ success: true, message: "Category deleted" });
});

module.exports = router;

const express = require("express");
const User = require("./models/User");
const { protect, admin } = require("./auth");
const { HttpError } = require("./errors");

const router = express.Router();
router.use(protect, admin);

const notYourself = (req) => {
  if (String(req.user._id) === req.params.id) {
    throw new HttpError(400, "You cannot change or delete your own admin account");
  }
};

router.get("/", async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, users });
});

router.put("/:id", async (req, res) => {
  notYourself(req);
  const { role } = req.body || {};
  if (!["customer", "admin"].includes(role)) throw new HttpError(400, "Invalid role");
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { returnDocument: "after" });
  if (!user) throw new HttpError(404, "User not found");
  res.json({ success: true, user });
});

router.delete("/:id", async (req, res) => {
  notYourself(req);
  if (!(await User.findByIdAndDelete(req.params.id))) throw new HttpError(404, "User not found");
  res.json({ success: true, message: "User deleted" });
});

module.exports = router;

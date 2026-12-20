const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const { createToken, protect } = require("./auth");
const { HttpError } = require("./errors");

const router = express.Router();

const publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
});

router.post("/register", async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (![name, email, password].every((v) => typeof v === "string" && v.trim())) {
    throw new HttpError(400, "Name, email and password are required");
  }
  if (password.length < 6) throw new HttpError(400, "Use a password of at least 6 characters");
  if (await User.findOne({ email: email.trim().toLowerCase() })) {
    throw new HttpError(409, "An account with this email already exists");
  }

  const user = await User.create({
    name,
    email,
    phone: phone ? String(phone) : undefined,
    password: await bcrypt.hash(password, 10),
  });
  res.status(201).json({ success: true, token: createToken(user._id), user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    throw new HttpError(400, "Email and password are required");
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  // Same message for both cases, so nobody can find out which emails are registered.
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, "Wrong email or password");
  }
  res.json({ success: true, token: createToken(user._id), user: publicUser(user) });
});

router.get("/me", protect, (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});

module.exports = router;

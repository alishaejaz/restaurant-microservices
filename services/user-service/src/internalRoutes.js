// Called only by menu-service and order-service.
// The gateway (nginx) does not expose /internal to the internet.
const express = require("express");
const User = require("./models/User");
const { HttpError } = require("./errors");

const router = express.Router();

router.get("/:id", async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, "User not found");
  const { _id, name, email, phone, role } = user;
  res.json({ success: true, user: { _id, name, email, phone, role } });
});

module.exports = router;

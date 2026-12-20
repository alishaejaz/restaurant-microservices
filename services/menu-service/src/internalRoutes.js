// Called only by order-service, to get current names, prices and availability.
// The gateway (nginx) does not expose /internal to the internet.
const express = require("express");
const MenuItem = require("./models/MenuItem");

const router = express.Router();

router.get("/", async (req, res) => {
  const ids = String(req.query.ids || "").split(",").filter(Boolean);
  const menuItems = await MenuItem.find({ _id: { $in: ids } });
  res.json({ success: true, menuItems });
});

module.exports = router;

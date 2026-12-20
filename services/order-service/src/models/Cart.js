const mongoose = require("mongoose");

// menuItem and user are ids that belong to other services' databases,
// so there is no "ref" here: details are fetched over HTTP instead.
const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, required: true, unique: true },
    items: [
      {
        _id: false,
        menuItem: { type: mongoose.Schema.Types.ObjectId, required: true },
        quantity: { type: Number, default: 1, min: 1 },
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Cart", cartSchema);

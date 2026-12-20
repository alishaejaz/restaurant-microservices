const mongoose = require("mongoose");

const STATUSES = ["Pending", "Accepted", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

const orderSchema = new mongoose.Schema(
  {
    // Copied at the time of ordering, so later changes do not rewrite history.
    user: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    customer: { name: String, email: String, phone: String },
    items: [
      {
        _id: false,
        menuItem: { type: mongoose.Schema.Types.ObjectId, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    deliveryAddress: { type: String, required: true, trim: true },
    totalPrice: { type: Number, required: true },
    paymentMethod: { type: String, enum: ["Cash on Delivery", "Card"], default: "Cash on Delivery" },
    paymentStatus: { type: String, enum: ["Pending", "Paid"], default: "Pending" },
    status: { type: String, enum: STATUSES, default: "Pending" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Order", orderSchema);
module.exports.STATUSES = STATUSES;

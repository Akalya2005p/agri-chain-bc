const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: Number, unique: true },
    batch: { type: mongoose.Schema.Types.ObjectId, ref: "Batch", required: true },
    batchBlockchainId: { type: Number },
    consumer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    retailer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    quantity: { type: Number, required: true },
    pricePerUnit: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    blockchainTxHash: { type: String, default: "" },
    deliveryAddress: { type: String, default: "" },
    notes: { type: String, default: "" },
    statusHistory: [
      {
        status: String,
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        timestamp: { type: Date, default: Date.now },
        note: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);

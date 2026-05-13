const mongoose = require("mongoose");

const ownershipRecordSchema = new mongoose.Schema({
  from: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  to: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  role: { type: String },
  price: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now },
  transferNote: { type: String, default: "" },
  txHash: { type: String, default: "" },
});

const batchSchema = new mongoose.Schema(
  {
    batchId: { type: Number, unique: true },
    cropType: { type: String, required: true },
    harvestDate: { type: String, required: true },
    quantity: { type: Number, required: true },
    unit: { type: String, default: "kg" },
    description: { type: String, default: "" },
    farmerPrice: { type: Number, required: true },
    distributorPrice: { type: Number, default: 0 },
    retailerPrice: { type: Number, default: 0 },
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    distributor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    retailer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    currentOwner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: {
      type: String,
      enum: ["created", "with_distributor", "with_retailer", "sold"],
      default: "created",
    },
    blockchainTxHash: { type: String, default: "" },
    ownershipHistory: [ownershipRecordSchema],
    qrCode: { type: String, default: "" },
    location: { type: String, default: "" },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Batch", batchSchema);

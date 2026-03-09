import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true, // one payment record per order (MVP-safe)
    },

    method: {
      type: String,
      enum: ["razorpay", "cod"],
      required: true,
    },

    paymentId: {
      type: String, // gateway payment/transaction id
      trim: true,
    },

    status: {
      type: String,
      enum: ["pending", "success", "failed", "refunded"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

export const Payment =
  mongoose.models.Payment || mongoose.model("Payment", paymentSchema);

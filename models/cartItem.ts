import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    variantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProductVariant",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate variant entries per user
cartItemSchema.index({ userId: 1, variantId: 1 }, { unique: true });

export const CartItem =
  mongoose.models.CartItem || mongoose.model("CartItem", cartItemSchema);

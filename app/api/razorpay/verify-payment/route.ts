import { NextResponse } from "next/server";
import crypto from "crypto";
import { connectToDb } from "@/lib/connectToDb";
import { Order } from "@/models/order";
import { CartItem } from "@/models/cartItem";
import { Payment } from "@/models/payment";
import { auth } from "@/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      internalOrderId,
    } = body;

    // 1. Verify Signature
    const generated_signature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generated_signature !== razorpay_signature) {
      return NextResponse.json(
        { success: false, error: "Invalid signature" },
        { status: 400 },
      );
    }

    // 2. Database Operations
    await connectToDb();

    // Create Payment Record (Ensuring orderId is internalOrderId)
    await Payment.create({
      orderId: internalOrderId,
      method: "razorpay",
      paymentId: razorpay_payment_id,
      status: "success",
    });

    // Update Order Status
    await Order.findByIdAndUpdate(internalOrderId, { status: "paid" });

    // Clear Cart
    const session = await auth();
    if (session?.user?.id) {
      await CartItem.deleteMany({ userId: session.user.id });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Verification Error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}

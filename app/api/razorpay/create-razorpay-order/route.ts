import { auth } from "@/auth";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();

    const order = await razorpay.orders.create({
      amount: body.amount,
      currency: body.currency || "INR",
      receipt: `receipt_${body.orderId}`,
      notes: {
        internalOrderId: body.orderId, // Crucial for backend tracking
      },
    });

    return NextResponse.json(order);
  } catch (error: any) {
    console.error("Razorpay Order Error:", error);
    return NextResponse.json(
      { error: "Order Creation Failed" },
      { status: 500 },
    );
  }
}

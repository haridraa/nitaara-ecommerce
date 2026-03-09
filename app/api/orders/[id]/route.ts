import { auth } from "@/auth";
import { connectToDb } from "@/lib/connectToDb";
import { Order } from "@/models/order";
import { OrderItem } from "@/models/orderItem";
import { Payment } from "@/models/payment"; // Added to show payment status
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth();
    const { id } = await params;

    // 1. Authentication Check
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDb();

    // 2. Fetch Order with Ownership Check
    const order = await Order.findOne({
      _id: id,
      userId: session.user.id,
    }).lean();

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // 3. Fetch Associated Items and Payment Info
    // Running these in parallel for better performance
    const [items, payment] = await Promise.all([
      OrderItem.find({ orderId: id }).lean(),
      Payment.findOne({ orderId: id }).lean(),
    ]);

    // 4. Combine Data
    return NextResponse.json(
      {
        ...order,
        items,
        payment: payment || { status: "pending", method: "not selected" },
      },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("GET_ORDER_DETAIL_ERROR:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}

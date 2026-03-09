import { auth } from "@/auth";
import { connectToDb } from "@/lib/connectToDb";
import { Order } from "@/models/order";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await auth();
    // In production, add: if (session?.user?.role !== "admin") return 401
    if (!session)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDb();

    // 1. Fetch All Orders + User Details
    const orders = await Order.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .lean();

    // 2. Calculate "Funky Stats"
    const totalRevenue = orders.reduce(
      (acc, curr) => acc + (curr.status === "paid" ? curr.totalAmount : 0),
      0,
    );
    const pendingAmount = orders.reduce(
      (acc, curr) => acc + (curr.status === "pending" ? curr.totalAmount : 0),
      0,
    );
    const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

    const stats = {
      totalOrders: orders.length,
      totalRevenue,
      pendingAmount,
      avgOrderValue: Math.round(avgOrderValue),
      statusBreakdown: {
        paid: orders.filter((o) => o.status === "paid").length,
        pending: orders.filter((o) => o.status === "pending").length,
        shipped: orders.filter((o) => o.status === "shipped").length,
      },
    };

    return NextResponse.json({ orders, stats }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch admin data" },
      { status: 500 },
    );
  }
}

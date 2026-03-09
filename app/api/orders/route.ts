import { auth } from "@/auth";
import { connectToDb } from "@/lib/connectToDb";
import { CartItem } from "@/models/cartItem";
import { Order } from "@/models/order";
import { OrderItem } from "@/models/orderItem";
import { ProductVariant } from "@/models/productVariant";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic"; // Add this line at the very top

export async function GET(req: NextRequest) {
  try {
    // 1. Get the Session
    const session = await auth();

    console.log(session);

    // 2. Security Check
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDb();

    // 3. Fetch Orders for THIS user only
    const orders = await Order.find({ userId: session.user.id })
      .sort({ createdAt: -1 }) // Newest first
      .lean();

    // 4. Fetch items for these specific orders to send a complete object
    const orderIds = orders.map((order) => order._id);
    const allItems = await OrderItem.find({
      orderId: { $in: orderIds },
    }).lean();

    // 5. Merge items into their respective orders
    const response = orders.map((order) => ({
      ...order,
      items: allItems.filter(
        (item) => item.orderId.toString() === order._id.toString(),
      ),
    }));

    return NextResponse.json(response, { status: 200 });
  } catch (error: any) {
    console.error("GET_ORDERS_ERROR:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    console.log(session);

    // 1. Authentication
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDb();

    // 2. Fetch Cart Items with Product Details
    const { shippingAddress } = await req.json();
    const cartItems = await CartItem.find({ userId: session.user.id }).populate(
      {
        path: "variantId",
        populate: { path: "productId" },
      },
    );

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // 3. Validate Stock and Calculate Total
    let totalAmount = 0;
    for (const item of cartItems) {
      const variant = item.variantId as any;
      if (variant.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${variant.productId.name}` },
          { status: 400 },
        );
      }
      totalAmount += variant.productId.price * item.quantity;
    }

    console.log(totalAmount);

    // 4. Create the Order (The Snapshot)
    const newOrder = await Order.create({
      userId: session.user.id,
      totalAmount,
      status: "pending",
      shippingAddress, // Ensure your schema has this field!
    });

    // 5. Create Order Items and Update Stock
    const orderItemsData = cartItems.map((item) => {
      const variant = item.variantId as any;
      const product = variant.productId;

      return {
        orderId: newOrder._id,
        productName: product.name,
        size: variant.size,
        color: variant.color,
        price: product.price, // Locking in the price at time of purchase
        quantity: item.quantity,
      };
    });

    // Bulk create order items
    await OrderItem.insertMany(orderItemsData);

    // 6. Update Stock Levels
    for (const item of cartItems) {
      await ProductVariant.findByIdAndUpdate(item.variantId._id, {
        $inc: { stock: -item.quantity },
      });
    }

    // 7. Clear User's Cart
    await CartItem.deleteMany({ userId: session.user.id });

    return NextResponse.json(
      { message: "Order created successfully", order: newOrder },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("ORDER_CREATION_ERROR:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}

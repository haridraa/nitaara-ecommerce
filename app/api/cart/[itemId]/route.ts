import { auth } from "@/auth";
import { connectToDb } from "@/lib/connectToDb";
import { CartItem } from "@/models/cartItem";
import { ProductVariant } from "@/models/productVariant";
import { NextRequest, NextResponse } from "next/server";

interface UpdateQuantityRequest {
  quantity: number;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ itemId: string }> },
) {
  try {
    const session = await auth();
    const { itemId } = await params;

    // 1. Authentication Check
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: UpdateQuantityRequest = await req.json();
    const { quantity } = body;

    // 2. Input Validation
    if (quantity < 1) {
      return NextResponse.json(
        { error: "Quantity must be at least 1" },
        { status: 400 },
      );
    }

    await connectToDb();

    // 3. Ownership & Existence Check
    // We find the cart item and populate the variant to check stock in one go
    const cartItem = await CartItem.findOne({
      _id: itemId,
      userId: session.user.id,
    }).populate("variantId");

    if (!cartItem) {
      return NextResponse.json(
        { error: "Cart item not found" },
        { status: 404 },
      );
    }

    // 4. Stock Validation
    const variant = cartItem.variantId as any; // Cast to any or your ProductVariant interface
    if (variant.stock < quantity) {
      return NextResponse.json(
        { error: `Only ${variant.stock} items available in stock` },
        { status: 400 },
      );
    }

    // 5. Update the quantity
    cartItem.quantity = quantity;
    await cartItem.save();

    return NextResponse.json(cartItem, { status: 200 });
  } catch (error: any) {
    console.error("UPDATE_CART_ERROR:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ itemId: string }> },
) {
  try {
    const session = await auth();
    const { itemId } = await params;

    // 1. Authentication Check
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDb();

    // 2. Delete with Ownership Check
    // We filter by both the itemId and the userId to prevent unauthorized deletions
    const deletedItem = await CartItem.findOneAndDelete({
      _id: itemId,
      userId: session.user.id,
    });

    // 3. Handle Case Where Item Doesn't Exist
    if (!deletedItem) {
      return NextResponse.json(
        { error: "Cart item not found or already removed" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Item removed from cart successfully" },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("DELETE_CART_ERROR:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}

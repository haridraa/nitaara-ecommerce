import { auth } from "@/auth"; // Your Next Auth configuration path
import { CartItem } from "@/models/cartItem";
import { connectToDb } from "@/lib/connectToDb";

// Ensure related models are registered for .populate()
import "@/models/productVariant";
import "@/models/product";
import { NextRequest } from "next/server";
import { ProductVariant } from "@/models/productVariant";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    // 1. Check Authentication
    if (!session || !session.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }

    await connectToDb();

    // 2. Fetch User's Cart with Deep Population
    const cartItems = await CartItem.find({ userId: session.user.id })
      .populate({
        path: "variantId",
        populate: {
          path: "productId",
          select: "name price imageUrl", // Only fetch what the UI needs
        },
      })
      .lean(); // Returns plain JS objects for better performance

    // 3. Transform data for the Frontend
    const response = cartItems.map((item) => {
      const variant = item.variantId;
      const product = variant?.productId;

      return {
        cartItemId: item._id,
        variantId: variant?._id,
        productId: product?._id,
        name: product?.name || "Product Unavailable",
        price: product?.price || 0,
        image: product?.imageUrl,
        size: variant?.size,
        color: variant?.color,
        quantity: item.quantity,
        stock: variant?.stock,
        totalPrice: (product?.price || 0) * item.quantity,
      };
    });

    return new Response(JSON.stringify(response), { status: 200 });
  } catch (error) {
    console.error("CART_API_ERROR:", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    // 1. Check Authentication
    if (!session || !session.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }

    const { variantId, quantity = 1 } = await req.json();

    if (!variantId) {
      return new Response(JSON.stringify({ error: "Variant ID is required" }), {
        status: 400,
      });
    }

    await connectToDb();

    // 2. Validate Stock Availability
    const variant = await ProductVariant.findById(variantId);
    if (!variant) {
      return new Response(
        JSON.stringify({ error: "Product variant not found" }),
        { status: 404 },
      );
    }

    if (variant.stock < quantity) {
      return new Response(
        JSON.stringify({ error: "Insufficient stock available" }),
        { status: 400 },
      );
    }

    // 3. Upsert Logic (Update if exists, otherwise create)
    // Using findOneAndUpdate with upsert: true handles the "duplicate variant per user" logic
    const cartItem = await CartItem.findOneAndUpdate(
      { userId: session.user.id, variantId: variantId },
      { $inc: { quantity: quantity } }, // Increment quantity if it already exists
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );

    return new Response(JSON.stringify(cartItem), { status: 201 });
  } catch (error) {
    console.error("ADD_TO_CART_ERROR:", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}

import { connectToDb } from "@/lib/connectToDb";
import { Product } from "@/models/product";
import { ProductVariant } from "@/models/productVariant";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectToDb();
    const { id } = await params;

    // 1. Fetch the Product
    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // 2. Fetch the Variants associated with this product
    const variants = await ProductVariant.find({ productId: id });

    // 3. Return combined data
    return NextResponse.json(
      {
        ...product._doc, // Spread the mongoose document data
        variants: variants || [],
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid ID or Server Error" },
      { status: 500 },
    );
  }
}

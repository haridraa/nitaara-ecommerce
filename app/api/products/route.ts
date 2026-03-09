import { auth } from "@/auth";
import cloudinary from "@/lib/cloudinary";
import { connectToDb } from "@/lib/connectToDb";
import { Product } from "@/models/product";
import { ProductVariant } from "@/models/productVariant";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    await connectToDb();

    const { searchParams } = new URL(req.url);
    const size = searchParams.get("size");
    const color = searchParams.get("color");

    const variantMatch: any = {};
    if (size) variantMatch.size = size;
    if (color) variantMatch.color = color;
    variantMatch.stock = { $gt: 0 };

    const products = await Product.aggregate([
      { $match: { isActive: true } },

      {
        $lookup: {
          from: "productvariants",
          let: { productId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$productId", "$$productId"] },
                ...variantMatch,
              },
            },
          ],
          as: "variants",
        },
      },

      // 🔑 Only keep products that HAVE matching variants
      {
        $match: {
          "variants.0": { $exists: true },
        },
      },

      { $sort: { createdAt: -1 } },
    ]);

    return NextResponse.json(products);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Cloudinary Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, price, description, image, variants } = body;

    await connectToDb();

    // 1. Upload to Cloudinary
    const uploadResponse = await cloudinary.uploader.upload(image, {
      folder: "clothes-ecommerce",
    });

    // 2. Create the Main Product
    const product = await Product.create({
      name,
      price,
      description,
      imageUrl: uploadResponse.secure_url,
    });

    // 3. Create the Variants linked to this product
    if (variants && variants.length > 0) {
      const variantsWithProductId = variants.map((v: any) => ({
        ...v,
        productId: product._id,
      }));
      await ProductVariant.insertMany(variantsWithProductId);
    }

    return NextResponse.json(
      { message: "Product and variants created", productId: product._id },
      { status: 201 },
    );
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

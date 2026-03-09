"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, X, Plus, Trash2, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface VariantInput {
  size: string;
  color: string;
  stock: number;
}

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  // State for dynamic variants
  const [variants, setVariants] = useState<VariantInput[]>([
    { size: "S", color: "Black", stock: 10 },
  ]);

  const addVariant = () => {
    setVariants([...variants, { size: "", color: "", stock: 0 }]);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const updateVariant = (
    index: number,
    field: keyof VariantInput,
    value: string | number,
  ) => {
    const newVariants = [...variants];
    newVariants[index] = { ...newVariants[index], [field]: value };
    setVariants(newVariants);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!imageFile) return alert("Please upload an image");
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    // Convert image to Base64 for simpler API handling since we are sending JSON
    const reader = new FileReader();
    reader.readAsDataURL(imageFile);
    reader.onloadend = async () => {
      const base64Image = reader.result;

      const payload = {
        name: formData.get("name"),
        price: Number(formData.get("price")),
        description: formData.get("description"),
        image: base64Image,
        variants: variants, // Send the array of variants
      };

      try {
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!res.ok) throw new Error("Failed to create product");
        router.push("/products");
      } catch (err) {
        alert("Error creating product.");
      } finally {
        setLoading(false);
      }
    };
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <Link
        href="/products"
        className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-black mb-10 transition-colors"
      >
        <ArrowLeft size={14} /> Catalog
      </Link>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-2 gap-16"
      >
        {/* Left: Media & Basic Info */}
        <div className="space-y-10">
          <div className="space-y-4">
            <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
              Archive Image
            </label>
            <div className="relative aspect-[3/4] bg-neutral-50 border border-dashed border-neutral-200 flex items-center justify-center overflow-hidden">
              {preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <label className="cursor-pointer text-center">
                  <Upload size={24} className="mx-auto text-neutral-300 mb-2" />
                  <span className="text-[10px] uppercase tracking-widest text-neutral-400">
                    Select File
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setImageFile(file);
                        setPreview(URL.createObjectURL(file));
                      }
                    }}
                  />
                </label>
              )}
            </div>
          </div>

          <input
            name="name"
            placeholder="PRODUCT NAME"
            className="w-full border-b py-3 outline-none uppercase text-lg tracking-tighter"
            required
          />
          <input
            name="price"
            type="number"
            placeholder="PRICE (INR)"
            className="w-full border-b py-3 outline-none font-light"
            required
          />
          <textarea
            name="description"
            placeholder="DESCRIPTION"
            rows={3}
            className="w-full border-b py-3 outline-none text-sm font-light resize-none"
          />
        </div>

        {/* Right: Variant Management */}
        <div className="space-y-8">
          <div className="flex justify-between items-center border-b pb-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
              Variants & Stock
            </h2>
            <button
              type="button"
              onClick={addVariant}
              className="text-[10px] flex items-center gap-1 font-bold uppercase tracking-widest hover:underline"
            >
              <Plus size={12} /> Add Size
            </button>
          </div>

          <div className="space-y-6">
            {variants.map((variant, index) => (
              <div
                key={index}
                className="flex gap-4 items-end animate-in fade-in slide-in-from-top-2"
              >
                <div className="flex-1 space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-neutral-400">
                    Size
                  </label>
                  <input
                    value={variant.size}
                    onChange={(e) =>
                      updateVariant(index, "size", e.target.value)
                    }
                    placeholder="S, M, L..."
                    className="w-full border-b py-2 text-sm outline-none focus:border-black"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-neutral-400">
                    Color
                  </label>
                  <input
                    value={variant.color}
                    onChange={(e) =>
                      updateVariant(index, "color", e.target.value)
                    }
                    placeholder="Black"
                    className="w-full border-b py-2 text-sm outline-none focus:border-black"
                  />
                </div>
                <div className="w-20 space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-neutral-400">
                    Stock
                  </label>
                  <input
                    type="number"
                    value={variant.stock}
                    onChange={(e) =>
                      updateVariant(index, "stock", parseInt(e.target.value))
                    }
                    className="w-full border-b py-2 text-sm outline-none focus:border-black"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeVariant(index)}
                  className="pb-2 text-neutral-300 hover:text-black"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-5 text-[10px] font-bold uppercase tracking-[0.3em] flex items-center justify-center gap-3 disabled:bg-neutral-400 mt-12"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              "Publish Archive Piece"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, Loader2 } from "lucide-react";

interface Variant {
  _id: string;
  size: string;
  color: string;
  stock: number;
}

export default function ProductForm({ variants }: { variants: Variant[] }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Group variants by color for the UI
  const colors = [...new Set(variants.map((v) => v.color))];
  const selectedVariant = variants.find((v) => v._id === selectedId);

  const handleAddToCart = async () => {
    if (!selectedId) return;

    setLoading(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId: selectedId, quantity: 1 }),
      });

      if (res.status === 401) {
        router.push("/api/auth/signin"); // NextAuth default signin
        return;
      }

      if (res.ok) {
        window.dispatchEvent(new Event("cart-updated"));
        router.push("/cart");
        router.refresh();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to add to cart");
      }
    } catch (err) {
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Sizes Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-xs uppercase tracking-widest font-semibold text-neutral-400">
            Select Size
          </span>
          {selectedVariant && (
            <span className="text-[10px] text-neutral-400 uppercase">
              {selectedVariant.stock} units available
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {variants.map((v) => (
            <button
              key={v._id}
              onClick={() => setSelectedId(v._id)}
              disabled={v.stock === 0}
              className={`px-6 py-3 text-xs border transition-all duration-200 ${
                v.stock === 0
                  ? "border-neutral-100 text-neutral-300 cursor-not-allowed"
                  : selectedId === v._id
                    ? "border-black bg-black text-white"
                    : "border-neutral-200 hover:border-black text-neutral-600"
              }`}
            >
              {v.size}
            </button>
          ))}
        </div>
      </div>

      {/* Colors Section (Visual Only) */}
      <div className="space-y-4">
        <span className="text-xs uppercase tracking-widest font-semibold text-neutral-400">
          Available Colors
        </span>
        <div className="flex gap-3">
          {colors.map((color) => (
            <div key={color} className="flex flex-col items-center gap-2">
              <div
                className="w-6 h-6 rounded-full border border-neutral-200 shadow-inner"
                style={{
                  backgroundColor: color.toLowerCase().replace(" ", ""),
                }}
              />
              <span className="text-[10px] text-neutral-500 uppercase tracking-tighter">
                {color}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={handleAddToCart}
        disabled={loading || !selectedId}
        className={`w-full py-5 rounded-full flex items-center justify-center gap-3 transition-all duration-300 active:scale-[0.98] ${
          !selectedId || loading
            ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
            : "bg-black text-white hover:bg-neutral-800 shadow-xl shadow-black/5"
        }`}
      >
        {loading ? (
          <Loader2 className="animate-spin" size={20} />
        ) : (
          <>
            <ShoppingBag size={18} />
            <span className="text-sm font-bold uppercase tracking-widest">
              {selectedId ? "Add to Bag" : "Choose your size"}
            </span>
          </>
        )}
      </button>
    </div>
  );
}

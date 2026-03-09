"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  X,
  SlidersHorizontal,
  ArrowRight,
  RotateCcw,
} from "lucide-react";

/* 🔒 HARDCODED COLORS */
const COLORS = [
  { name: "Baby Pink", hex: "#f4c2c2" },
  { name: "Bottle Green", hex: "#006a4e" },
  { name: "Peach", hex: "#ffe5b4" },
  { name: "Pink", hex: "#ffc0cb" },
  { name: "Red", hex: "#ff0000" },
  { name: "Yellow", hex: "#ffff00" },
];

export default function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // 🔑 Initialize filters from URL
  const [selectedSize, setSelectedSize] = useState(
    searchParams.get("size") || "",
  );
  const [selectedColor, setSelectedColor] = useState(
    searchParams.get("color") || "",
  );

  // 🔥 Single source of truth: URL → fetch
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedSize) params.set("size", selectedSize);
    if (selectedColor) params.set("color", selectedColor);

    const queryString = params.toString();
    router.replace(queryString ? `/products?${queryString}` : "/products", {
      scroll: false,
    });

    async function fetchProducts() {
      setLoading(true);
      try {
        const res = await fetch(`/api/products?${queryString}`);
        const data = await res.json();
        setAllProducts(data);
      } catch (err) {
        console.error("Failed to load products");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [selectedSize, selectedColor, router]);

  // 🔍 Frontend text search
  const filteredProducts = useMemo(() => {
    return allProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [searchQuery, allProducts]);

  if (loading) return <ProductsSkeleton />;

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-16 md:py-24">
      {/* --- HEADER SECTION --- */}
      <header className="mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
          <div className="space-y-4">
            <nav className="text-[10px] uppercase tracking-[0.2em] text-neutral-400 mb-4">
              Home / Products / <span className="text-black">All</span>
            </nav>
            <h1 className="text-3xl font-light tracking-tight">Collection</h1>
          </div>

          {/* Search & Toggle Row */}
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-80 group">
              <Search
                className="absolute left-0 top-1/2 -translate-y-1/2 text-neutral-400 group-focus-within:text-black transition-colors"
                size={18}
              />
              <input
                type="text"
                placeholder="Search collection..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-b border-neutral-200 py-3 pl-8 pr-10 text-sm outline-none focus:border-black transition-all duration-500 placeholder:text-neutral-300"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 p-3 px-5 border rounded-full transition-all duration-300 ${
                showFilters
                  ? "bg-black text-white border-black"
                  : "border-neutral-200 hover:border-black text-neutral-600"
              }`}
            >
              <span className="text-xs uppercase tracking-widest">Filter</span>
              <SlidersHorizontal size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* --- EXPANDABLE FILTER DRAWER --- */}
      <div
        className={`overflow-hidden transition-all duration-500 ease-in-out border-b border-neutral-100 ${
          showFilters
            ? "max-h-[500px] opacity-100 mb-16 pb-12"
            : "max-h-0 opacity-0 mb-0"
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-4">
          {/* Size Section */}
          <div className="space-y-5">
            <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-neutral-900">
              Select Size
            </h4>
            <div className="flex flex-wrap gap-2">
              {["S", "M", "L", "XL"].map((size) => (
                <button
                  key={size}
                  onClick={() =>
                    setSelectedSize(selectedSize === size ? "" : size)
                  }
                  className={`w-12 h-12 text-[11px] border transition-all duration-300 ${
                    selectedSize === size
                      ? "border-black bg-black text-white"
                      : "border-neutral-200 hover:border-black text-neutral-500"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* ✅ COLOR SECTION (UPDATED) */}
          <div className="space-y-5">
            <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-neutral-900">
              Select Color
            </h4>

            <div className="flex flex-wrap gap-4">
              {COLORS.map((color) => (
                <button
                  key={color.name}
                  onClick={() =>
                    setSelectedColor(
                      selectedColor === color.name ? "" : color.name,
                    )
                  }
                  className="group flex flex-col items-center gap-2"
                >
                  <div
                    className={`w-8 h-8 rounded-full transition-all duration-300 ${
                      selectedColor === color.name
                        ? "ring-1 ring-black ring-offset-4"
                        : ""
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                  <span
                    className={`text-[9px] uppercase tracking-tighter ${
                      selectedColor === color.name
                        ? "text-black font-bold"
                        : "text-neutral-400 group-hover:text-black"
                    }`}
                  >
                    {color.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Actions Section */}
          <div className="flex flex-col justify-end md:items-end gap-4">
            <div className="text-right">
              <p className="text-[11px] text-neutral-400 uppercase tracking-widest">
                Results
              </p>
              <p className="text-2xl font-light">
                {filteredProducts.length} Items
              </p>
            </div>

            {(selectedSize || selectedColor) && (
              <button
                onClick={() => {
                  setSelectedSize("");
                  setSelectedColor("");
                }}
                className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-red-500 hover:underline transition-all"
              >
                <RotateCcw size={12} />
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* --- PRODUCT GRID --- */}
      {filteredProducts.length === 0 ? (
        <EmptyState query={searchQuery} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
          {filteredProducts.map((product, index) => (
            <ProductCard key={product._id} product={product} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}

/* --- COMPONENTS --- */

function ProductCard({ product, index }: { product: any; index: number }) {
  return (
    <Link
      href={`/products/${product._id}`}
      className="group block"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-neutral-100 mb-6">
        <Image
          src={product.imageUrl || "/placeholder.jpg"}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-[1.5s] group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-start gap-4">
          <h3 className="text-[13px] uppercase tracking-wider font-medium">
            {product.name}
          </h3>
          <span className="text-[13px] text-neutral-600 font-light">
            ₹{product.price.toLocaleString()}
          </span>
        </div>
        <p className="text-[11px] text-neutral-400 tracking-wide uppercase">
          {product.category || "Nitaara Clothing"}
        </p>
      </div>
    </Link>
  );
}

function ProductsSkeleton() {
  return (
    <div className="max-w-[1400px] mx-auto px-6 py-24">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="space-y-4">
            <div className="aspect-[4/5] bg-neutral-100 animate-pulse rounded-sm" />
            <div className="h-4 w-2/3 bg-neutral-50 animate-pulse" />
            <div className="h-3 w-1/3 bg-neutral-50 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <div className="flex flex-col items-center py-40 text-center">
      <div className="p-6 bg-neutral-50 rounded-full mb-8">
        <Search size={32} className="text-neutral-300" />
      </div>
      <h3 className="text-xl font-light mb-2">No matching items</h3>
      <p className="text-sm text-neutral-500 max-w-xs mx-auto mb-8">
        We couldn't find anything matching "{query}". Try adjusting your filters
        or search terms.
      </p>
      <button
        onClick={() => (window.location.href = "/products")}
        className="px-8 py-3 bg-black text-white text-[10px] uppercase tracking-[0.2em] hover:bg-neutral-800 transition-colors"
      >
        View All Products
      </button>
    </div>
  );
}

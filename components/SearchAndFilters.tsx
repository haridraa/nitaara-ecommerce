"use client";

import { Search, X, SlidersHorizontal } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export function SearchAndFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");

  // keep input synced if URL changes (back/forward)
  useEffect(() => {
    setQ(searchParams.get("q") || "");
  }, [searchParams]);

  // debounce URL update
  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());

      if (q) params.set("q", q);
      else params.delete("q");

      const qs = params.toString();
      router.push(qs ? `/products?${qs}` : "/products");
    }, 300);

    return () => clearTimeout(t);
  }, [q, searchParams, router]);

  return (
    <div className="flex items-center gap-4 w-full md:w-auto">
      {/* 🔍 SEARCH */}
      <div className="relative flex-1 md:w-80 group">
        <Search
          className="absolute left-0 top-1/2 -translate-y-1/2 text-neutral-400 group-focus-within:text-black transition-colors"
          size={18}
        />

        <input
          type="text"
          placeholder="Search collection..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full bg-transparent border-b border-neutral-200 py-3 pl-8 pr-10 text-sm outline-none focus:border-black transition-all duration-500 placeholder:text-neutral-300"
        />

        {q && (
          <button
            onClick={() => setQ("")}
            className="absolute right-0 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* 🎛 FILTER BUTTON (hook for variant filters) */}
      <button
        onClick={() => {
          // example toggle: only in-stock
          const params = new URLSearchParams(searchParams.toString());

          if (params.get("inStock") === "true") {
            params.delete("inStock");
          } else {
            params.set("inStock", "true");
          }

          router.push(`/products?${params.toString()}`);
        }}
        className="p-3 border border-neutral-100 rounded-full hover:bg-neutral-50 transition-colors"
      >
        <SlidersHorizontal size={18} className="text-neutral-600" />
      </button>
    </div>
  );
}

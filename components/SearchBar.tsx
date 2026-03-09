"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");

  // Optional: Debounce search to avoid too many fetches
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (query) {
        router.push(`/products?q=${query}`);
      } else {
        router.push("/products");
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [query, router]);

  return (
    <div className="relative w-full max-w-md">
      <div className="relative flex items-center">
        <Search className="absolute left-3 text-neutral-400" size={16} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search collections..."
          className="w-full bg-neutral-50 border-none py-3 pl-10 pr-10 text-sm focus:ring-1 focus:ring-black transition-all rounded-sm placeholder:text-neutral-400 placeholder:italic"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 text-neutral-400 hover:text-black"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

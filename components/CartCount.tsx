"use client";

import { useEffect, useState } from "react";

export default function CartCount() {
  const [count, setCount] = useState(0);

  const fetchCount = async () => {
    try {
      const res = await fetch("/api/cart");
      if (res.ok) {
        const data = await res.json();
        // Sum up the quantities of all items in the cart
        const totalItems = data.reduce(
          (acc: number, item: any) => acc + item.quantity,
          0,
        );
        setCount(totalItems);
      }
    } catch (error) {
      console.error("Error fetching cart count:", error);
    }
  };

  useEffect(() => {
    fetchCount();

    // Listen for custom "cart-updated" events to refresh the count instantly
    window.addEventListener("cart-updated", fetchCount);
    return () => window.removeEventListener("cart-updated", fetchCount);
  }, []);

  return (
    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black text-[10px] text-white">
      {count}
    </span>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2, Plus, Minus, ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface CartItem {
  cartItemId: string;
  variantId: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  quantity: number;
  stock: number;
  totalPrice: number;
}

export default function Cart() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false); // New state

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error("Failed to fetch cart");
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, newQty: number) => {
    if (newQty < 1) return;
    // Optimistic UI update
    setItems((prev) =>
      prev.map((item) =>
        item.cartItemId === itemId
          ? { ...item, quantity: newQty, totalPrice: item.price * newQty }
          : item,
      ),
    );

    await fetch(`/api/cart/${itemId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity: newQty }),
    });
  };

  const removeItem = async (itemId: string) => {
    setItems((prev) => prev.filter((item) => item.cartItemId !== itemId));
    await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
  };

  const handleCheckout = () => {
    // We don't create the order yet; we just move to the address/payment screen
    router.push("/checkout");
  };

  const subtotal = items.reduce((acc, item) => acc + item.totalPrice, 0);

  if (loading)
    return (
      <div className="p-20 text-center uppercase tracking-widest">
        Loading Archive...
      </div>
    );

  return (
    <div className="max-w-7xl mx-auto px-8 py-16 text-neutral-900">
      <h1 className="text-4xl font-light tracking-tighter mb-12 uppercase">
        Your Cart
      </h1>

      {items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-neutral-500 mb-8">Your cart is currently empty.</p>
          <Link
            href="/"
            className="border-b border-black pb-1 uppercase text-sm font-bold"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* --- Items List --- */}
          <div className="lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.cartItemId}
                className="flex gap-6 py-8 border-b border-neutral-100 last:border-0"
              >
                <div className="w-24 h-32 bg-neutral-100 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between">
                    <div>
                      <h3 className="font-medium text-lg">{item.name}</h3>
                      <p className="text-sm text-neutral-500 uppercase tracking-widest mt-1">
                        {item.color} / {item.size}
                      </p>
                    </div>
                    <p className="font-medium">₹{item.price.toFixed(2)}</p>
                  </div>

                  <div className="flex justify-between items-end">
                    <div className="flex items-center border border-neutral-200">
                      <button
                        onClick={() =>
                          updateQuantity(item.cartItemId, item.quantity - 1)
                        }
                        className="p-2 hover:bg-neutral-50"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-4 text-sm">{item.quantity}</span>
                      <button
                        onClick={() =>
                          updateQuantity(item.cartItemId, item.quantity + 1)
                        }
                        className="p-2 hover:bg-neutral-50"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.cartItemId)}
                      className="text-neutral-400 hover:text-red-500 transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* --- Summary --- */}
          <div className="lg:col-span-4">
            <div className="bg-neutral-50 p-8 sticky top-24">
              <h2 className="text-lg font-medium mb-6 uppercase tracking-widest">
                Order Summary
              </h2>
              <div className="space-y-4 text-sm border-b border-neutral-200 pb-6 mb-6">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Shipping</span>
                  <span className="text-neutral-500 italic text-[10px] uppercase tracking-tighter">
                    Complimentary
                  </span>
                </div>
              </div>
              <div className="flex justify-between font-bold text-lg mb-8">
                <span>Total</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <button
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="w-full bg-black text-white py-4 flex items-center justify-center gap-2 hover:bg-neutral-800 disabled:bg-neutral-400 transition uppercase text-sm tracking-widest font-bold"
              >
                {isCheckingOut ? (
                  <>
                    Processing <Loader2 className="animate-spin" size={16} />
                  </>
                ) : (
                  <>
                    Checkout <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </div>{" "}
        </div>
      )}
    </div>
  );
}

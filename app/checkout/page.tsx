"use client";

import { useState } from "react";
import Payment from "@/components/Payment";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zip: "",
  });
  const [orderData, setOrderData] = useState<{
    orderId: string;
    totalAmount: number;
  } | null>(null);
  const router = useRouter();

  // Inside CheckoutPage.tsx

  const handleInitializeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shippingAddress: address }),
      });

      if (!res.ok) throw new Error("Order creation failed");

      const data = await res.json();

      // Map the internal '_id' from your DB to the 'orderId' state
      setOrderData({
        orderId: data.order._id, // Accessing the nested _id
        totalAmount: data.order.totalAmount,
      });
    } catch (err) {
      console.error(err);
      alert("Could not initialize order. Check console.");
    }
  };
  return (
    <div className="max-w-4xl mx-auto px-6 py-20">
      <h1 className="text-3xl font-light uppercase tracking-tighter mb-10">
        Checkout
      </h1>

      {!orderData ? (
        <form onSubmit={handleInitializeOrder} className="space-y-6 max-w-md">
          <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400">
            Shipping Address
          </h2>
          <input
            required
            placeholder="Street"
            className="w-full border-b py-3 outline-none focus:border-black"
            onChange={(e) => setAddress({ ...address, street: e.target.value })}
          />
          <div className="flex gap-4">
            <input
              required
              placeholder="City"
              className="w-1/2 border-b py-3 outline-none"
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
            />
            <input
              required
              placeholder="ZIP"
              className="w-1/2 border-b py-3 outline-none"
              onChange={(e) => setAddress({ ...address, zip: e.target.value })}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-black text-white py-4 uppercase text-xs font-bold tracking-widest"
          >
            Continue to Payment
          </button>
        </form>
      ) : (
        <div className="bg-neutral-50 p-10 text-center space-y-6">
          <p className="uppercase tracking-widest text-sm">
            Total Amount: ₹{orderData.totalAmount}
          </p>
          <Payment
            amount={orderData.totalAmount}
            orderId={orderData.orderId}
            text="Pay with Razorpay"
            className="w-full max-w-xs mx-auto bg-black text-white py-4 uppercase text-xs font-bold tracking-widest"
            onSuccess={() => {
              window.dispatchEvent(new Event("cart-updated"));
              router.push(`/orders/${orderData.orderId}`);
            }}
          />
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Package,
  MapPin,
  CreditCard,
  ChevronLeft,
} from "lucide-react";

export default function OrderDetailsPage() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const isSuccess = searchParams.get("success") === "true";

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrder() {
      try {
        const res = await fetch(`/api/orders/${id}`);
        const data = await res.json();
        setOrder(data);
      } catch (err) {
        console.error("Error fetching order details");
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [id]);

  if (loading)
    return (
      <div className="p-20 text-center uppercase tracking-widest italic">
        Retrieving Order...
      </div>
    );
  if (!order)
    return (
      <div className="p-20 text-center uppercase tracking-widest">
        Order not found.
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <Link
        href="/orders"
        className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-black mb-12 transition-colors"
      >
        <ChevronLeft size={14} /> Back to History
      </Link>

      {/* Success Banner */}
      {isSuccess && (
        <div className="mb-12 p-6 bg-neutral-900 text-white rounded-sm flex items-center gap-4">
          <CheckCircle2 size={24} className="text-white" />
          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest">
              Payment Successful
            </h2>
            <p className="text-xs text-neutral-400 font-light mt-1">
              Your archive is being prepared for dispatch.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        {/* Left Column: Items */}
        <div className="lg:col-span-8 space-y-10">
          <div>
            <h1 className="text-2xl font-light tracking-tighter uppercase mb-2">
              Order #{order._id.slice(-8).toUpperCase()}
            </h1>
            <p className="text-xs text-neutral-400 font-light uppercase tracking-widest">
              Placed on {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div className="space-y-6 border-t border-neutral-100 pt-8">
            {order.items.map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center">
                <div className="flex gap-4">
                  <div className="w-16 h-20 bg-neutral-100 rounded-sm flex-shrink-0" />{" "}
                  {/* Image Placeholder */}
                  <div>
                    <h3 className="text-sm font-medium uppercase">
                      {item.productName}
                    </h3>
                    <p className="text-[10px] text-neutral-400 uppercase tracking-widest mt-1">
                      {item.color} / {item.size} x {item.quantity}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-light">
                  ₹{item.price.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Summary & Shipping */}
        <div className="lg:col-span-4 space-y-12">
          {/* Shipping Info */}
          <div className="space-y-4">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400 flex items-center gap-2">
              <MapPin size={12} /> Shipping To
            </h2>
            <div className="text-sm font-light leading-relaxed">
              <p>{order.shippingAddress.street}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.zip}
              </p>
            </div>
          </div>

          {/* Payment Info */}
          <div className="space-y-4 pt-8 border-t border-neutral-100">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400 flex items-center gap-2">
              <CreditCard size={12} /> Payment Status
            </h2>
            <p
              className={`text-xs font-bold uppercase tracking-widest ${order.status === "paid" ? "text-green-600" : "text-amber-500"}`}
            >
              {order.status}
            </p>
          </div>

          {/* Total */}
          <div className="pt-8 border-t border-neutral-100">
            <div className="flex justify-between items-end">
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                Total Charged
              </span>
              <span className="text-xl font-light tracking-tighter">
                ₹{order.totalAmount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import {
  ShoppingBag,
  DollarSign,
  Activity,
  Clock,
  ExternalLink,
  Plus, // Added Plus icon
} from "lucide-react";
import Link from "next/link";

export default function AdminOrdersPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/orders")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="p-20 text-center text-xs uppercase tracking-widest">
        Accessing Vault...
      </div>
    );

  // Fallback for empty data
  const orders = data?.orders || [];
  const stats = data?.stats || {
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
    pendingAmount: 0,
  };

  return (
    <div className="max-w-7xl mx-auto px-8 py-16 bg-white min-h-screen">
      {/* --- Updated Header with CTA --- */}
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-light tracking-tighter uppercase">
            Operations
          </h1>
          <p className="text-neutral-500 text-sm mt-2">
            Real-time overview of Nitaara Store.
          </p>
        </div>

        <Link
          href="/products/new"
          className="flex items-center justify-center gap-2 bg-black text-white px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-neutral-800 transition-all rounded-sm"
        >
          <Plus size={14} /> Enlist New Item
        </Link>
      </div>

      {/* --- Funky Stats Grid --- */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-16">
        <StatCard
          title="Gross Revenue"
          value={`₹${stats.totalRevenue.toLocaleString()}`}
          icon={<DollarSign size={16} />}
        />
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          icon={<ShoppingBag size={16} />}
        />
        <StatCard
          title="Avg. Ticket"
          value={`₹${stats.avgOrderValue}`}
          icon={<Activity size={16} />}
        />
        <StatCard
          title="Pending"
          value={`₹${stats.pendingAmount}`}
          icon={<Clock size={16} />}
          color="text-amber-500"
        />
      </div>

      {/* --- Orders Table --- */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-neutral-100 text-[10px] uppercase tracking-[0.2em] text-neutral-400">
              <th className="py-4 font-bold">Order ID</th>
              <th className="py-4 font-bold">Customer</th>
              <th className="py-4 font-bold">Status</th>
              <th className="py-4 font-bold text-right">Amount</th>
              <th className="py-4 font-bold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {orders.map((order: any) => (
              <tr
                key={order._id}
                className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors group"
              >
                <td className="py-6 font-mono text-xs text-neutral-500">
                  #{order._id.slice(-8).toUpperCase()}
                </td>
                <td className="py-6">
                  <div className="font-medium">
                    {order.userId?.name || "Guest User"}
                  </div>
                  <div className="text-[10px] text-neutral-400">
                    {order.userId?.email || "No email available"}
                  </div>
                </td>
                <td className="py-6">
                  <span
                    className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${
                      order.status === "paid"
                        ? "bg-green-50 text-green-700 border-green-100"
                        : "bg-neutral-50 text-neutral-500 border-neutral-200"
                    }`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="py-6 text-right font-medium">
                  ₹{order.totalAmount.toLocaleString()}
                </td>
                <td className="py-6 text-right">
                  <Link
                    href={`/orders/${order._id}`}
                    className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-tighter hover:underline"
                  >
                    Details <ExternalLink size={10} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color = "text-black" }: any) {
  return (
    <div className="p-6 border border-neutral-100 bg-white rounded-sm">
      <div className="flex items-center justify-between mb-4 text-neutral-400">
        <span className="text-[10px] font-bold uppercase tracking-widest">
          {title}
        </span>
        {icon}
      </div>
      <div className={`text-2xl font-light tracking-tighter ${color}`}>
        {value}
      </div>
    </div>
  );
}

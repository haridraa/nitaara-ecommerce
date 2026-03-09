import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Package, ChevronRight, Clock } from "lucide-react";
import { cookies } from "next/headers"; // Import cookies

async function getOrders() {
  const cookieStore = await cookies(); // Get cookies from the current request context
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/orders`, {
    method: "GET",
    headers: {
      // Forward the cookies so the API knows who is asking
      Cookie: cookieStore.toString(),
    },
  });
  if (!res.ok) return [];
  return res.json();
}

export default async function OrdersPage() {
  const session = await auth();
  if (!session) redirect("/api/auth/signin");

  const orders = await getOrders();

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <div className="mb-12">
        <h1 className="text-3xl font-light tracking-tighter uppercase">
          Order History
        </h1>
        <p className="text-neutral-500 text-sm mt-2 font-light">
          Manage your recent purchases and track shipments.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-neutral-200 rounded-lg">
          <Package className="mx-auto text-neutral-300 mb-4" size={40} />
          <p className="text-neutral-500 font-light">No orders found yet.</p>
          <Link
            href="/shop"
            className="text-sm font-bold uppercase border-b border-black mt-4 inline-block"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order: any) => (
            <div
              key={order._id}
              className="group border border-neutral-100 bg-white hover:border-neutral-300 transition-all duration-300"
            >
              <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                {/* Order Metadata */}
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] uppercase tracking-widest font-bold px-2 py-1 bg-neutral-100">
                      {order.status}
                    </span>
                    <span className="text-xs text-neutral-400 font-light">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <h2 className="text-sm font-medium pt-2">
                    Order #{order._id.slice(-8).toUpperCase()}
                  </h2>
                  <p className="text-neutral-500 text-xs font-light">
                    {order.items.length}{" "}
                    {order.items.length === 1 ? "Item" : "Items"} — ₹
                    {order.totalAmount.toLocaleString()}
                  </p>
                </div>

                {/* Item Preview (Tiny Thumbnails) */}
                <div className="flex -space-x-2 overflow-hidden">
                  {/* If you store image URLs in OrderItems, map them here. 
                       Otherwise, show placeholders based on count. */}
                  {order.items.slice(0, 3).map((_: any, i: number) => (
                    <div
                      key={i}
                      className="w-10 h-10 rounded-full border-2 border-white bg-neutral-100 flex items-center justify-center text-[8px] font-bold"
                    >
                      ITEM
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <div className="w-10 h-10 rounded-full border-2 border-white bg-neutral-900 text-white flex items-center justify-center text-[8px]">
                      +{order.items.length - 3}
                    </div>
                  )}
                </div>

                {/* Link to Details */}
                <Link
                  href={`/orders/${order._id}`}
                  className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest group-hover:gap-4 transition-all"
                >
                  View Details <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

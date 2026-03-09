import Image from "next/image";
import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm"; // Update this path
import { ChevronRight } from "lucide-react";

async function getProductData(id: string) {
  // Use your env variable or absolute URL
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/products/${id}`, {
    cache: "no-store",
  });

  if (!res.ok) return null;
  return res.json();
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductData(id);

  if (!product) notFound();

  return (
    <main className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-2 text-[10px] uppercase tracking-widest text-neutral-400">
        <a href="/" className="hover:text-black">
          Home
        </a>
        <ChevronRight size={10} />
        <a href="/products" className="hover:text-black">
          Products
        </a>
        <ChevronRight size={10} />
        <span className="text-neutral-900 truncate">{product.name}</span>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24 items-start">
          {/* Left: Hero Image */}
          <div className="sticky top-24 group">
            <div className="aspect-[3/4] bg-neutral-50 relative overflow-hidden rounded-sm">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>

          {/* Right: Details & Form */}
          <div className="flex flex-col space-y-10 py-4">
            <header className="space-y-4">
              <h1 className="text-4xl font-light text-neutral-900 tracking-tighter leading-tight uppercase">
                {product.name}
              </h1>
              <p className="text-2xl font-medium text-neutral-900">
                ₹{product.price.toLocaleString()}
              </p>
            </header>

            <div className="space-y-6">
              <p className="text-neutral-500 leading-relaxed font-light text-base max-w-lg">
                {product.description}
              </p>

              <div className="h-px bg-neutral-100 w-full" />

              <ProductForm variants={product.variants} />
            </div>

            {/* Features Accordion */}
            <div className="border-t border-neutral-100 pt-10 space-y-4">
              <details className="group cursor-pointer">
                <summary className="list-none flex justify-between items-center text-xs font-bold uppercase tracking-widest">
                  Composition & Care
                  <span className="transition-transform duration-300 group-open:rotate-180">
                    +
                  </span>
                </summary>
                <div className="mt-4 text-sm text-neutral-500 font-light space-y-2">
                  <p>100% Sustainably sourced materials.</p>
                  <p>Dry clean only for longevity.</p>
                </div>
              </details>

              <details className="group cursor-pointer">
                <summary className="list-none flex justify-between items-center text-xs font-bold uppercase tracking-widest">
                  Shipping & Delivery
                  <span className="transition-transform duration-300 group-open:rotate-180">
                    +
                  </span>
                </summary>
                <div className="mt-4 text-sm text-neutral-500 font-light">
                  Standard delivery: 3-5 business days. <br />
                  Express options available at checkout.
                </div>
              </details>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

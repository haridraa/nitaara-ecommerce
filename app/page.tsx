import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MoveDown } from "lucide-react";

async function getFeaturedProducts() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/products`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return data.slice(0, 4); 
}

export default async function LandingPage() {
  const featured = await getFeaturedProducts();

  return (
    <div className="flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative h-[90vh] w-full flex items-center justify-center overflow-hidden bg-neutral-100">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/pink.jpg"
            alt="Hero Collection"
            fill
            priority
            className="object-cover object-center brightness-[0.9]"
          />
        </div>

        <div className="relative z-10 text-center text-white px-6">
          <span className="text-[10px] uppercase tracking-[0.4em] font-bold mb-4 block animate-fade-in">
            New Arrivals 
          </span>
          <h1 className="text-6xl md:text-8xl font-light tracking-tighter uppercase mb-8 leading-[0.9]">
            Everyday style, <br /> done right          
          </h1>
          <Link
            href="/products"
            className="inline-flex items-center gap-3 bg-white text-black px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-neutral-100 transition-all group"
          >
            Explore Collection{" "}
            <ArrowRight
              size={16}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>

        
      </section>

      {/* 2. FEATURED ARCHIVE */}
      <section className="max-w-7xl mx-auto px-6 py-24 w-full">
        <div className="flex justify-between items-end mb-16">
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400">
              Featured Archive
            </h2>
            <p className="text-2xl font-light tracking-tight">
              Handpicked essentials for the season.
            </p>
          </div>
          <Link
            href="/products"
            className="text-xs font-bold uppercase tracking-widest border-b border-black pb-1 hover:text-neutral-500 hover:border-neutral-500 transition-all"
          >
            View All
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featured.map((product: any) => (
            <Link
              key={product._id}
              href={`/products/${product._id}`}
              className="group"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-neutral-50 mb-6">
                <Image
                  src={product.imageUrl || "/placeholder.jpg"}
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex justify-between items-start">
                <h3 className="text-sm font-medium uppercase tracking-tight">
                  {product.name}
                </h3>
                <span className="text-sm font-light text-neutral-500">
                  ₹{product.price.toLocaleString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. BRAND PHILOSOPHY */}
      <section className="bg-neutral-50 py-32">
        <div className="max-w-3xl mx-auto px-6 text-center space-y-8">
          <h2 className="text-xs font-bold uppercase tracking-[0.4em] text-neutral-400">
            Our Ethics
          </h2>
          <p className="text-3xl md:text-4xl font-light leading-snug tracking-tighter">
            "Nitaara Clothing was born from the desire to strip away the noise. We don't
            believe in fast fashion. We believe in pieces that live in your
            wardrobe for a decade, not a week."
          </p>
        
        </div>
      </section>

      {/* 4. INSTAGRAM / SOCIAL GRID PREVIEW */}
      <section className="py-24 border-t border-neutral-100">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 px-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="aspect-square bg-neutral-100 relative grayscale hover:grayscale-0 transition-all duration-500"
            >
              {/* Place holder for social feed images */}
              <div className="absolute inset-0 flex items-center justify-center text-[8px] text-neutral-400 font-bold uppercase tracking-widest">
                @NitaaraArchive
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

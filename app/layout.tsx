import type { Metadata } from "next";
import { Inter, Playfair_Display, Plus_Jakarta_Sans, Roboto_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import CartCount from "@/components/CartCount";
import { auth } from "@/auth";
import LogoutButton from "@/components/LogoutButton";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });
const playfair = Playfair_Display({subsets: ["latin"]});
const jakarta = Plus_Jakarta_Sans({subsets: ["latin"]});
const roboto = Roboto_Mono({subsets: ["latin"]})

export const metadata: Metadata = {
  title: "NITAARA | Curated Essentials",
  description: "High-quality minimalist apparel.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <html lang="en">
      <body className={`${roboto.className} bg-white text-black antialiased`}>
        {/* Navigation */}
        <Navbar session={session} /> {/* Page Content */}
        <main className="pt-16 min-h-screen">{children}</main>
        {/* Simple Footer */}
        <footer className="border-t border-gray-100 py-12 px-6">
          <div className="mx-auto max-w-7xl flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-xs text-gray-400">
              © 2026 Nitaara. Quality over quantity.
            </p>
            <div className="flex gap-6 text-xs text-gray-400 uppercase tracking-widest">
              <a href="#" className="hover:text-black">
                Instagram
              </a>
              <a href="#" className="hover:text-black">
                Shipping
              </a>
              <a href="#" className="hover:text-black">
                Privacy
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

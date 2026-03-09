"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react"; // Install lucide-react or use SVGs
import CartCount from "@/components/CartCount";
import LogoutButton from "@/components/LogoutButton";

export default function Navbar({ session }: { session: any }) {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: "Products", href: "/products" },
    { name: "Orders", href: "/orders" },
  ];

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 h-16">
        {/* Left: Logo */}
        <Link href="/" className="text-xl font-bold tracking-tighter uppercase w-50">
          <img src={"/images/LOGO-nitaara.png"}></img>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <div className="flex items-center gap-8 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-gray-500 transition-colors"
              >
                {link.name}
              </Link>
            ))}
            {session?.user.role === "admin" && (
              <Link
                href="/admin/orders"
                className="hover:text-gray-500 transition-colors"
              >
                Admin
              </Link>
            )}
            <Link
              href="/cart"
              className="relative flex items-center gap-1 group"
            >
              <span className="text-sm font-medium">Cart</span>
              <CartCount />
            </Link>
          </div>

          <div className="h-4 w-[1px] bg-gray-200"></div>

          <div className="flex items-center gap-5">
            {!session ? (
              <Link
                href="/login"
                className="text-sm font-medium hover:text-gray-500 transition-colors"
              >
                Login
              </Link>
            ) : (
              <LogoutButton user={session.user} />
            )}
          </div>
        </div>

        {/* Mobile: Icons & Hamburger */}
        <div className="flex items-center gap-4 md:hidden">
          <Link href="/cart" className="relative flex items-center gap-1">
            <span className="text-sm font-medium">Cart</span>
            <CartCount />
          </Link>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-gray-600 focus:outline-none"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="md:hidden border-b border-gray-100 bg-white px-6 py-8 animate-in slide-in-from-top duration-300">
          <div className="flex flex-col gap-6 text-lg font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            {session?.user.role === "admin" && (
              <Link href="/admin/orders" onClick={() => setIsOpen(false)}>
                Admin
              </Link>
            )}
            <hr className="border-gray-100" />
            {!session ? (
              <Link href="/login" onClick={() => setIsOpen(false)}>
                Login
              </Link>
            ) : (
              <div onClick={() => setIsOpen(false)}>
                <LogoutButton user={session.user} />
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

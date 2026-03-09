"use client";

import { signOut } from "next-auth/react";
import Image from "next/image";

interface LogoutButtonProps {
  user: {
    name?: string | null;
    image?: string | null;
  };
}

export default function LogoutButton({ user }: LogoutButtonProps) {
  return (
    <div className="flex items-center">
      {/* Profile Section */}
      <div className="flex items-center gap-2 group">
        <div className="relative w-7 h-7 overflow-hidden rounded-full border border-neutral-100 bg-neutral-100">
          <Image
            src={user.image || "/placeholder-user.jpg"}
            alt="User"
            fill
            className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
          />
        </div>
        <span className="hidden sm:block text-[10px] font-bold uppercase tracking-widest text-neutral-400">
          {user.name?.split(" ")[0]}
        </span>
      </div>

      {/* Logout Trigger */}
      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        className="text-[10px] font-bold uppercase tracking-[0.2em] hover:text-red-500 transition-colors pl-4 py-1"
      >
        Logout
      </button>
    </div>
  );
}

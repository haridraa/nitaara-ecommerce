"use client";

import { signIn } from "next-auth/react";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-6 py-12">
      {/* Container Card */}
      <div className="w-full max-w-md bg-white p-12 rounded-4xl shadow-sm border border-gray-100 flex flex-col items-center">
        {/* Subtle Brand Identity */}
        <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 border border-gray-100 shadow-inner">
          <div className="h-3 w-3 rounded-full bg-black animate-pulse" />
        </div>

        {/* Messaging */}
        <div className="mb-10 text-center">
          <h1 className="text-2xl font-medium tracking-tight text-gray-900">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Sign in to continue to your workspace
          </p>
        </div>

        {/* The Google Button */}
        <button
          onClick={() => signIn("google", { callbackUrl: "/" })}
          className="group relative flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50 hover:border-gray-300 active:scale-[0.98]"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.76c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.74H2.18C1.43 9.24 1 10.97 1 12s.43 2.76 1.18 4.26l3.66-2.84z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.74l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Continue with Google
        </button>

        {/* Footer info */}
        <p className="mt-12 text-center text-xs text-gray-400">
          New here? Access is granted via approved Google accounts.
        </p>
      </div>

      {/* Legal/Links at bottom of page */}
      <footer className="mt-8 flex gap-4 text-xs text-gray-300">
        <a href="#" className="hover:text-gray-500 transition-colors">
          Privacy
        </a>
        <span>&bull;</span>
        <a href="#" className="hover:text-gray-500 transition-colors">
          Terms
        </a>
      </footer>
    </div>
  );
}

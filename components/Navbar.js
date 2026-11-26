"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, User, LogOut, LogIn, Search, PlusSquare } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

export default function Navbar({ user, profile, searchQuery, setSearchQuery }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-pulse-500 flex items-center justify-center text-white font-bold text-xl shadow-sm">
              P
            </div>
            <span className="text-xl font-bold text-pulse-500 hidden sm:inline tracking-tight">
              PulseBook
            </span>
          </Link>

          {/* Search */}
          {typeof setSearchQuery === "function" && (
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery || ""}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posts or people..."
                className="pl-9 pr-4 py-1.5 bg-[#f0f2f5] rounded-full text-sm w-64 focus:outline-none focus:ring-2 focus:ring-pulse-500"
              />
            </div>
          )}
        </div>

        {/* Center Navigation */}
        <nav className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/"
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition ${
              pathname === "/"
                ? "text-pulse-500 bg-pulse-50"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="hidden sm:inline">Feed</span>
          </Link>

          {user && (
            <Link
              href="/profile"
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition ${
                pathname === "/profile"
                  ? "text-pulse-500 bg-pulse-50"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <User className="w-5 h-5" />
              <span className="hidden sm:inline">Profile</span>
            </Link>
          )}
        </nav>

        {/* Right User Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/profile"
                className="flex items-center gap-2 hover:bg-gray-100 px-2.5 py-1.5 rounded-full transition"
              >
                <div className="w-7 h-7 rounded-full bg-pulse-500 text-white flex items-center justify-center text-xs font-semibold">
                  {(profile?.full_name || user.email || "U")[0].toUpperCase()}
                </div>
                <span className="text-sm font-medium hidden sm:inline max-w-[120px] truncate">
                  {profile?.full_name || user.email?.split("@")[0]}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                title="Log out"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-pulse-500 text-white text-sm font-medium hover:bg-pulse-600 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

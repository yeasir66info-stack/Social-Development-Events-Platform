"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useToast } from "@/components/ToastProvider";

function NavbarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const syncUser = () => {
    try {
      const token = localStorage.getItem("civicpulse_token");
      const rawUser = localStorage.getItem("civicpulse_user");
      if (token && rawUser) {
        setUser(JSON.parse(rawUser));
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    syncUser();
    setProfileDropdownOpen(false);
    setMenuOpen(false);
    window.addEventListener("storage", syncUser);
    return () => window.removeEventListener("storage", syncUser);
  }, [pathname]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("civicpulse_token");
    localStorage.removeItem("civicpulse_user");
    setUser(null);
    setProfileDropdownOpen(false);
    setMenuOpen(false);
    showToast("Logged out successfully.");
    router.push("/login");
    router.refresh();
  };

  const navLinks = [
    { href: "/events", label: "Upcoming Events" },
    ...(user
      ? [
          { href: "/create-event", label: "Create Event" },
          { href: "/manage-events", label: "Manage Events" },
          { href: "/joined-events", label: "Joined Events" },
        ]
      : []),
  ];

  const isActive = (href) => pathname === href;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">
            SD
          </span>
          <span className="text-lg font-bold tracking-tight text-emerald-700">
            CivicPulse
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-4 lg:gap-6 shrink-0">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium whitespace-nowrap transition-colors ${
                isActive(link.href)
                  ? "text-emerald-600 font-semibold"
                  : "text-slate-700 hover:text-emerald-600"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {user ? (
            <div ref={dropdownRef} className="relative pl-1 shrink-0">
              <button
                type="button"
                onClick={() => setProfileDropdownOpen((prev) => !prev)}
                aria-expanded={profileDropdownOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.name || "User"}
                    className="h-6 w-6 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white uppercase">
                    {(user.name || user.email || "U")[0]}
                  </span>
                )}
                <span className="text-xs font-semibold text-slate-800 max-w-[110px] truncate">
                  {user.name || user.email}
                </span>
                <span
                  aria-hidden="true"
                  className={`text-[10px] text-slate-500 transition-transform duration-150 ${
                    profileDropdownOpen ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              </button>

              {profileDropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-2 shadow-lg z-50"
                >
                  <div className="px-3.5 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {user.name || "Volunteer"}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {user.email}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/manage-events"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="block px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-emerald-700"
                    >
                      Manage My Events
                    </Link>
                    <Link
                      href="/joined-events"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="block px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-emerald-700"
                    >
                      Joined Events
                    </Link>
                  </div>

                  <div className="border-t border-slate-100 pt-1 px-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <span>Logout</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/login"
                className="whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="md:hidden shrink-0 rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                isActive(link.href)
                  ? "bg-emerald-50 text-emerald-700 font-semibold"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {user ? (
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">
                  {user.name || user.email}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="shrink-0 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-100 flex gap-2">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center rounded-lg border border-slate-300 py-2 text-sm font-semibold text-slate-800"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 h-16 w-full border-b border-slate-200 bg-white/95 backdrop-blur-xs" />
      }
    >
      <NavbarContent />
    </Suspense>
  );
}
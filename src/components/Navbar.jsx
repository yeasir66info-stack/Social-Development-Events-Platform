"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dropdownRef = useRef(null);

  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const syncUserFromStorage = () => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("civicpulse_token");
    const rawUser = localStorage.getItem("civicpulse_user");

    if (token && rawUser) {
      try {
        setUser(JSON.parse(rawUser));
      } catch {
        setUser({ name: "Volunteer", email: "" });
      }
    } else if (token) {
      setUser({ name: "Volunteer", email: "" });
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    syncUserFromStorage();

    window.addEventListener("civicpulse-auth-change", syncUserFromStorage);
    window.addEventListener("storage", syncUserFromStorage);

    return () => {
      window.removeEventListener("civicpulse-auth-change", syncUserFromStorage);
      window.removeEventListener("storage", syncUserFromStorage);
    };
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("civicpulse_token");
    localStorage.removeItem("civicpulse_user");
    setUser(null);
    setDropdownOpen(false);
    window.dispatchEvent(new Event("civicpulse-auth-change"));
    router.push("/login");
    router.refresh();
  };

  const navLinkClass = (href) =>
    `text-sm font-medium transition-colors ${
      pathname === href
        ? "text-emerald-700 font-semibold"
        : "text-slate-700 hover:text-emerald-600"
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white shadow-xs">
            SD
          </span>
          <span className="text-lg font-bold tracking-tight text-emerald-700">
            CivicPulse
          </span>
        </Link>

        <nav className="flex items-center gap-5">
          <Link href="/events" className={navLinkClass("/events")}>
            Upcoming Events
          </Link>

          {user ? (
            <>
              <div className="hidden md:flex items-center gap-5">
                <Link
                  href="/create-event"
                  className={navLinkClass("/create-event")}
                >
                  Create Event
                </Link>
                <Link
                  href="/manage-events"
                  className={navLinkClass("/manage-events")}
                >
                  Manage Events
                </Link>
                <Link
                  href="/joined-events"
                  className={navLinkClass("/joined-events")}
                >
                  Joined Events
                </Link>
              </div>

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:border-emerald-400 transition-colors cursor-pointer"
                  title={user.name || user.email}
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.name || "User"}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white uppercase">
                      {(user.name || user.email || "U").charAt(0)}
                    </span>
                  )}
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {user.name || "Account"}
                  </span>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white py-2 shadow-lg z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {user.name || "Volunteer"}
                      </p>
                      {user.email && (
                        <p className="text-[11px] text-slate-500 truncate">
                          {user.email}
                        </p>
                      )}
                    </div>

                    <Link
                      href="/create-event"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-emerald-700"
                    >
                      Create Event
                    </Link>
                    <Link
                      href="/manage-events"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-emerald-700"
                    >
                      Manage Events
                    </Link>
                    <Link
                      href="/joined-events"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-emerald-700"
                    >
                      Joined Events
                    </Link>

                    <div className="mt-1 pt-1 border-t border-slate-100 px-3">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full rounded-lg bg-red-600 px-3 py-1.5 text-left text-xs font-semibold text-white hover:bg-red-700 transition-colors cursor-pointer"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                href="/login"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                <span>Register</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
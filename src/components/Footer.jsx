import React from "react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-700">
      <div className="mx-auto max-w-6xl px-4 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">
              SD
            </span>
            <span className="text-lg font-bold text-emerald-700">
              CivicPulse
            </span>
          </Link>
          <p className="mt-3 text-xs text-slate-500 leading-relaxed max-w-xs">
            A community-driven social development platform connecting local
            organizers and volunteers for impactful civic initiatives.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Quick Links
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/" className="hover:text-emerald-600">
                Home
              </Link>
            </li>
            <li>
              <Link href="/events" className="hover:text-emerald-600">
                Upcoming Events
              </Link>
            </li>
            <li>
              <Link href="/create-event" className="hover:text-emerald-600">
                Create Event
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Volunteer Portal
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/joined-events" className="hover:text-emerald-600">
                Joined Events
              </Link>
            </li>
            <li>
              <Link href="/manage-events" className="hover:text-emerald-600">
                Manage Events
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-emerald-600">
                Login / Register
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100 py-4 px-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} CivicPulse Social Development Platform. All
        rights reserved.
      </div>
    </footer>
  );
}
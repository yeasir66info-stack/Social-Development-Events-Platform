"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function JoinedEventsPage() {
  const router = useRouter();
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const [joinedEvents, setJoinedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchJoinedEvents() {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("civicpulse_token") || localStorage.getItem("token")
          : null;

      if (!token) {
        setLoading(false);
        setError("Please log in to view the events you have joined.");
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${baseUrl}/api/joined-events`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        const data = await res.json();
        if (!res.ok) {
          if (res.status === 401) {
            router.push("/login");
            return;
          }
          throw new Error(data.message || "Failed to load joined events.");
        }

        // Ensure sorted ascending by eventDate
        const sorted = Array.isArray(data)
          ? [...data].sort(
              (a, b) => new Date(a.eventDate) - new Date(b.eventDate)
            )
          : [];
        setJoinedEvents(sorted);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to fetch joined events.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchJoinedEvents();
    return () => controller.abort();
  }, [baseUrl, router]);

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date TBA";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return "Date TBA";
    return parsed.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-900 py-10 px-4">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Joined Events
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Your upcoming volunteer commitments, ordered by event date.
            </p>
          </div>

          <Link
            href="/events"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            Browse More Events
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 animate-pulse"
                >
                  <div className="h-44 w-full rounded-xl bg-slate-200" />
                  <div className="h-5 w-2/3 rounded bg-slate-200" />
                  <div className="h-4 w-1/2 rounded bg-slate-200" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
            >
              <p className="text-sm font-semibold text-red-700">{error}</p>
              <Link
                href="/login"
                className="mt-4 inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Go to Login
              </Link>
            </div>
          ) : joinedEvents.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <h2 className="text-lg font-semibold text-slate-900">
                No joined events yet
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Explore upcoming social development events and join an initiative
                near you.
              </p>
              <Link
                href="/events"
                className="mt-4 inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Explore Events
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {joinedEvents.map((item) => (
                <article
                  key={item._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                  <div className="relative h-44 w-full bg-slate-100">
                    <img
                      src={
                        item.thumbnail ||
                        "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=800&q=80"
                      }
                      alt={item.eventTitle}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">
                      Joined
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                      <span>{formatDate(item.eventDate)}</span>
                      <span>•</span>
                      <span className="text-slate-500">
                        {item.eventType || "Community"}
                      </span>
                    </div>

                    <h2 className="mt-2 text-lg font-bold text-slate-900 line-clamp-1">
                      {item.eventTitle}
                    </h2>

                    <p className="mt-1 text-sm text-slate-600 line-clamp-1">
                      {item.location}
                    </p>

                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        {item.userName || item.userEmail}
                      </span>
                      <Link
                        href={`/events/${item.eventId}`}
                        className="text-xs font-semibold text-emerald-600 hover:underline"
                      >
                        View Event →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
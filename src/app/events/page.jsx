"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const EVENT_TYPES = [
  "All",
  "Cleanup",
  "Plantation",
  "Donation",
  "Education",
  "Healthcare",
  "Awareness",
];

export default function UpcomingEventsPage() {
  const [events, setEvents] = useState([]);
  const [selectedType, setSelectedType] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchUpcomingEvents() {
      try {
        setLoading(true);
        setError(null);

        const baseUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const params = new URLSearchParams();

        if (selectedType && selectedType !== "All") {
          params.set("type", selectedType);
        }
        if (searchQuery.trim()) {
          params.set("search", searchQuery.trim());
        }

        const queryString = params.toString();
        const endpoint = `${baseUrl}/api/events${
          queryString ? `?${queryString}` : ""
        }`;

        const res = await fetch(endpoint, { signal: controller.signal });
        if (!res.ok) {
          throw new Error("Failed to load upcoming events from server.");
        }

        const data = await res.json();
        setEvents(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err.message || "Unable to connect to the server. Please try again."
          );
        }
      } finally {
        setLoading(false);
      }
    }

    const debounceTimer = setTimeout(fetchUpcomingEvents, 250);
    return () => {
      clearTimeout(debounceTimer);
      controller.abort();
    };
  }, [selectedType, searchQuery]);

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
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-8 border-b border-slate-200">
          <div>
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Community Initiatives
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Upcoming Social Development Events
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
              Browse verified local drives, workshops, and community service
              programs happening soon. Filter by category or search by title.
            </p>
          </div>

          <Link
            href="/create-event"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors shrink-0"
          >
            + Host an Event
          </Link>
        </div>

        {/* Search & Category Filter Controls */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Type Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {EVENT_TYPES.map((type) => {
              const active = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-white text-slate-700 border border-slate-200 hover:border-emerald-400 hover:text-emerald-700"
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events by title..."
              aria-label="Search events by title"
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <svg
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.05 6.05a7.5 7.5 0 0 0 10.6 10.6Z"
              />
            </svg>
          </div>
        </div>

        {/* Content States */}
        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 animate-pulse"
                >
                  <div className="h-44 w-full rounded-xl bg-slate-200" />
                  <div className="h-4 w-24 rounded bg-slate-200" />
                  <div className="h-5 w-3/4 rounded bg-slate-200" />
                  <div className="h-4 w-1/2 rounded bg-slate-200" />
                  <div className="h-9 w-full rounded-lg bg-slate-200" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
            >
              <p className="text-sm font-semibold text-red-700">{error}</p>
              <p className="mt-1 text-xs text-red-600">
                Make sure your Express server is running on port 8000.
              </p>
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <h2 className="text-lg font-semibold text-slate-900">
                No upcoming events found
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                {searchQuery || selectedType !== "All"
                  ? "Try clearing your search filter or switching to another category."
                  : "Be the first organizer to publish an upcoming community event."}
              </p>
              {(searchQuery || selectedType !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedType("All");
                    setSearchQuery("");
                  }}
                  className="mt-4 inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <article
                  key={event._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={
                        event.thumbnail ||
                        "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=800&q=80"
                      }
                      alt={event.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-emerald-700 shadow-xs">
                      {event.eventType || "Community"}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <span>{formatDate(event.eventDate)}</span>
                      <span>•</span>
                      <span className="truncate">{event.location}</span>
                    </div>

                    <h2 className="mt-2 text-lg font-bold text-slate-900 line-clamp-1">
                      {event.title}
                    </h2>

                    <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 flex-1">
                      {event.description}
                    </p>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500 truncate">
                        By {event.createdByEmail || "Organizer"}
                      </span>

                      <Link
                        href={`/events/${event._id}`}
                        className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors shrink-0"
                      >
                        View Details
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
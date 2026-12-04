"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const CATEGORIES = [
  "All",
  "Cleanup",
  "Plantation",
  "Donation",
  "Education",
  "Healthcare",
  "Awareness",
];

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=800&q=80";

function sanitizeImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return FALLBACK_IMAGE;
  let cleaned = rawUrl.trim();
  const markdownMatch = cleaned.match(/\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/i);
  if (markdownMatch && markdownMatch[1]) {
    cleaned = markdownMatch[1];
  } else if (cleaned.includes("](")) {
    const parts = cleaned.split("](");
    const second = parts[1]?.replace(/[)\s>]+$/g, "");
    const first = parts[0]?.replace(/^[<\s]+|[\]\s>]+$/g, "");
    cleaned = second && second.startsWith("http") ? second : first;
  }
  cleaned = cleaned.replace(/^[<>\s]+|[<>\s]+$/g, "");
  return cleaned.startsWith("http") ? cleaned : FALLBACK_IMAGE;
}

export default function UpcomingEventsPage() {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEvents = async (searchQuery = "", eventType = "All") => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append("search", searchQuery.trim());
      if (eventType && eventType !== "All") params.append("eventType", eventType);

      const queryString = params.toString();
      const url = `${baseUrl}/api/events${queryString ? `?${queryString}` : ""}`;

      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load upcoming events.");
      }

      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents(search, selectedType);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, selectedType]);

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date TBA";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return "Date TBA";
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-900 py-10 px-4">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              Community Drives
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Upcoming Events
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Browse verified local initiatives and join a drive near you.
            </p>
          </div>

          <Link
            href="/create-event"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            + Host an Event
          </Link>
        </div>

        <div className="mt-6 flex flex-col md:flex-row gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by title..."
            className="w-full md:flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full md:w-52 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? "All Categories" : cat}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-80 rounded-2xl border border-slate-200 bg-white animate-pulse"
                />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <h2 className="text-lg font-semibold text-slate-900">
                No upcoming events found
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Try clearing your search filter or create a new community event.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedType("All");
                }}
                className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <article
                  key={event._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="relative h-48 w-full bg-slate-100">
                    <img
                      src={sanitizeImageUrl(event.thumbnail)}
                      alt={event.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow-xs">
                      {event.eventType}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{formatDate(event.eventDate)}</span>
                      <span className="truncate max-w-[150px]">
                        {event.location}
                      </span>
                    </div>

                    <h2 className="mt-2 text-lg font-bold text-slate-900 line-clamp-1">
                      {event.title}
                    </h2>

                    <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 flex-1">
                      {event.description}
                    </p>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500 truncate max-w-[140px]">
                        By {event.createdByEmail?.split("@")[0] || "Organizer"}
                      </span>
                      <Link
                        href={`/events/${event._id}`}
                        className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-600 transition-colors"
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
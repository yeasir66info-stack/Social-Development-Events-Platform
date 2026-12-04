"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const FEATURES = [
  {
    id: 1,
    title: "Discover Local Impact",
    description:
      "Find verified cleanup drives, tree plantation campaigns, and relief drives happening near your neighborhood.",
  },
  {
    id: 2,
    title: "Organize With Ease",
    description:
      "Create and manage community initiatives with clear schedules, locations, and real-time participant tracking.",
  },
  {
    id: 3,
    title: "Track Your Contributions",
    description:
      "Keep a record of every social event you join and stay connected with fellow volunteers.",
  },
];

// Static sample gallery data (no Lorem Ipsum)
const GALLERY_ITEMS = [
  {
    id: 1,
    title: "Riverbank Cleanup Drive",
    location: "Dhaka",
    image:
      "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    title: "Urban Tree Plantation",
    location: "Chattogram",
    image:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    title: "Winter Warmth Distribution",
    location: "Sylhet",
    image:
      "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    title: "Community Book & Learning Corner",
    location: "Rajshahi",
    image:
      "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=80",
  },
];

export default function HomePage() {
  const [recentEvents, setRecentEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchRecentEvents = async () => {
      try {
        setLoadingEvents(true);
        setErrorMsg("");

        // Backend endpoint should return up to 6 recent upcoming events sorted by date
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || "";
        if (!baseUrl) {
          setRecentEvents([]);
          return;
        }

        const res = await fetch(`${baseUrl}/api/events/recent?limit=6`, {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Unable to load upcoming events right now.");
        }

        const data = await res.json();
        const list = Array.isArray(data) ? data : data.events || [];
        setRecentEvents(list.slice(0, 6));
      } catch (err) {
        setErrorMsg(err.message || "Failed to load events.");
      } finally {
        setLoadingEvents(false);
      }
    };

    fetchRecentEvents();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      {/* 1. Banner Section */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="inline-block rounded-full bg-emerald-100 dark:bg-emerald-950 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Community Action & Social Impact
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Build Stronger Communities Through Shared Action
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Join local volunteers, organize cleanups and tree plantations, and
              support meaningful grassroots initiatives across your city.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/events"
                className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Explore Upcoming Events
              </Link>
              <Link
                href="/create-event"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-6 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Host an Event
              </Link>
            </div>
          </div>

          <div className="w-full h-72 sm:h-88 lg:h-96 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1000&q=80"
              alt="Volunteers working together on a community development project"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. Feature Section */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Why Volunteer With Us
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            Practical tools designed to connect organizers and everyday citizens
            for measurable local change.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map((feature) => (
            <div
              key={feature.id}
              className="h-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
                  0{feature.id}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Recent Upcoming Events Section (Dynamic - up to 6 cards) */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Recent Upcoming Events
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                Latest scheduled community drives open for participation.
              </p>
            </div>
            <Link
              href="/events"
              className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors self-start sm:self-auto"
            >
              View All Events
            </Link>
          </div>

          {loadingEvents ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-80 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : errorMsg ? (
            <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-6 text-sm text-red-700 dark:text-red-300">
              {errorMsg}
            </div>
          ) : recentEvents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center">
              <p className="text-slate-700 dark:text-slate-300 font-medium">
                No upcoming events published yet.
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Once events are added from the Create Event page and connected to
                your API, up to 6 recent upcoming events will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentEvents.map((event) => (
                <article
                  key={event._id || event.id}
                  className="h-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden flex flex-col justify-between shadow-sm"
                >
                  <div>
                    <div className="h-48 w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                      <img
                        src={
                          event.thumbnail ||
                          "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80"
                        }
                        alt={event.title || "Community event"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        <span>{event.eventType || "Community"}</span>
                        <span>
                          {event.eventDate
                            ? new Date(event.eventDate).toLocaleDateString()
                            : "Upcoming"}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white line-clamp-1">
                        {event.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-1">
                        {event.location || "Location TBA"}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <Link
                      href={`/events/${event._id || event.id}`}
                      className="block w-full text-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                    >
                      View Event
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Gallery Section (Static community event photos) */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Community Moments Gallery
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            Highlights from past neighborhood cleanups, plantations, and aid
            drives.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {GALLERY_ITEMS.map((item) => (
            <div
              key={item.id}
              className="h-64 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 relative group shadow-sm"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-4 text-white">
                <p className="text-sm font-semibold leading-snug">
                  {item.title}
                </p>
                <p className="text-xs text-slate-200 mt-0.5">{item.location}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Newsletter Section (Design only, no backend functionality) */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Stay Updated on Local Drives
              </h2>
              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">
                Get monthly highlights of upcoming social development events and
                volunteer opportunities in your area.
              </p>
            </div>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto"
            >
              <input
                type="email"
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="w-full sm:w-72 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

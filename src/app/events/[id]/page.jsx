"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

function EventDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const eventId = params?.id;

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [joined, setJoined] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: "success" | "error", message: string }

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  useEffect(() => {
    if (!eventId) return;
    const controller = new AbortController();

    async function loadEventAndJoinStatus() {
      try {
        setLoading(true);
        setFeedback(null);

        const res = await fetch(`${baseUrl}/api/events/${eventId}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || "Event not found.");
        }

        const eventData = await res.json();
        setEvent(eventData);

        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("civicpulse_token") || localStorage.getItem("token")
            : null;

        if (token) {
          const joinedRes = await fetch(`${baseUrl}/api/joined-events`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          });
          if (joinedRes.ok) {
            const joinedList = await joinedRes.json();
            if (
              Array.isArray(joinedList) &&
              joinedList.some((item) => item.eventId === eventId)
            ) {
              setJoined(true);
            }
          }
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setFeedback({
            type: "error",
            message: err.message || "Failed to load event details.",
          });
        }
      } finally {
        setLoading(false);
      }
    }

    loadEventAndJoinStatus();
    return () => controller.abort();
  }, [eventId, baseUrl]);

  const handleJoinEvent = async () => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("civicpulse_token") || localStorage.getItem("token")
        : null;

    if (!token) {
      setFeedback({
        type: "error",
        message: "Please log in first to join this event. Redirecting to login...",
      });
      setTimeout(() => {
        router.push("/login");
      }, 1100);
      return;
    }

    try {
      setJoining(true);
      setFeedback(null);

      const res = await fetch(`${baseUrl}/api/events/${eventId}/join`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409) {
          setJoined(true);
        }
        throw new Error(data.message || "Could not join event.");
      }

      setJoined(true);
      setFeedback({
        type: "success",
        message: data.message || "You have successfully joined this event.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Something went wrong while joining.",
      });
    } finally {
      setJoining(false);
    }
  };

  const formatDateTime = (dateValue) => {
    if (!dateValue) return "Date TBA";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return "Date TBA";
    return parsed.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-900 py-10 px-4">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-600 transition-colors"
          >
            <span>← Back to Upcoming Events</span>
          </Link>
        </div>

        {feedback && (
          <div
            role="alert"
            className={`mb-6 rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {feedback.message}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 animate-pulse">
            <div className="h-72 w-full rounded-xl bg-slate-200" />
            <div className="h-6 w-1/3 rounded bg-slate-200" />
            <div className="h-8 w-2/3 rounded bg-slate-200" />
            <div className="h-24 w-full rounded bg-slate-200" />
          </div>
        ) : !event ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <h1 className="text-xl font-bold text-slate-900">Event Not Found</h1>
            <p className="mt-2 text-sm text-slate-600">
              This event may have been removed or the link is invalid.
            </p>
            <Link
              href="/events"
              className="mt-5 inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Browse Events
            </Link>
          </div>
        ) : (
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="relative h-64 sm:h-80 w-full bg-slate-100">
              <img
                src={
                  event.thumbnail ||
                  "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=1000&q=80"
                }
                alt={event.title}
                className="h-full w-full object-cover"
              />
              <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3.5 py-1 text-xs font-semibold text-emerald-700 shadow-xs">
                {event.eventType || "Community"}
              </span>
            </div>

            <div className="p-6 sm:p-8">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {event.title}
              </h1>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Event Date
                  </p>
                  <p className="mt-1 font-medium text-slate-900">
                    {formatDateTime(event.eventDate)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Location
                  </p>
                  <p className="mt-1 font-medium text-slate-900">
                    {event.location}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Organizer
                  </p>
                  <p className="mt-1 font-medium text-slate-900 truncate">
                    {event.createdByEmail || "CivicPulse Organizer"}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <h2 className="text-base font-semibold text-slate-900">
                  About This Initiative
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-slate-500">
                  Ready to contribute your time? Click join to save this event to
                  your Joined Events list.
                </p>

                <div className="flex items-center gap-3">
                  {joined && (
                    <Link
                      href="/joined-events"
                      className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
                    >
                      View Joined Events
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleJoinEvent}
                    disabled={joining || joined}
                    className={`rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer ${
                      joined
                        ? "bg-emerald-800/80 cursor-default"
                        : "bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60"
                    }`}
                  >
                    {joining
                      ? "Joining..."
                      : joined
                      ? "Joined Event"
                      : "Join Event"}
                  </button>
                </div>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}

export default function EventDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-900 py-10 px-4">
          <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 space-y-5 animate-pulse">
            <div className="h-72 w-full rounded-xl bg-slate-200" />
            <div className="h-6 w-1/3 rounded bg-slate-200" />
            <div className="h-8 w-2/3 rounded bg-slate-200" />
          </div>
        </div>
      }
    >
      <EventDetailsContent />
    </Suspense>
  );
}
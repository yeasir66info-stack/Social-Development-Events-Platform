"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const EVENT_TYPE_OPTIONS = [
  "Cleanup",
  "Plantation",
  "Donation",
  "Education",
  "Healthcare",
  "Awareness",
];


function sanitizeImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  let cleaned = rawUrl.trim();


  const markdownMatch = cleaned.match(/\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/i);
  if (markdownMatch && markdownMatch[1]) {
    cleaned = markdownMatch[1];
  } else if (cleaned.includes("](")) {

    const parts = cleaned.split("](");
    const secondUrl = parts[1]?.replace(/[)\s>]+$/g, "");
    const firstUrl = parts[0]?.replace(/^[<\s]+|[\]\s>]+$/g, "");
    cleaned = secondUrl && secondUrl.startsWith("http") ? secondUrl : firstUrl;
  }

  return cleaned.replace(/^[<>\s]+|[<>\s]+$/g, "");
}

export default function ManageEventsPage() {
  const router = useRouter();
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null); 
  const [editingEvent, setEditingEvent] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    eventType: "Cleanup",
    thumbnail: "",
    location: "",
    eventDate: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const getToken = () =>
    typeof window !== "undefined"
      ? localStorage.getItem("civicpulse_token") || localStorage.getItem("token")
      : null;

  const fetchMyEvents = async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      setFeedback({
        type: "error",
        message: "Please log in to manage your created events.",
      });
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${baseUrl}/api/my-events`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        throw new Error(data.message || "Failed to load your events.");
      }

      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Unable to fetch your events.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const toDateInputValue = (dateVal) => {
    if (!dateVal) return "";
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return "";
    return d.toISOString().split("T")[0];
  };

  const openEditModal = (event) => {
    setFeedback(null);
    setEditingEvent(event);
    setEditForm({
      title: event.title || "",
      description: event.description || "",
      eventType: event.eventType || "Cleanup",
      thumbnail: sanitizeImageUrl(event.thumbnail) || "",
      location: event.location || "",
      eventDate: toDateInputValue(event.eventDate),
    });
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!editingEvent) return;

    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    const cleanThumbnail = sanitizeImageUrl(editForm.thumbnail);
    try {
      new URL(cleanThumbnail);
    } catch {
      setFeedback({
        type: "error",
        message: "Please enter a valid direct thumbnail image URL.",
      });
      return;
    }

    try {
      setSavingEdit(true);
      setFeedback(null);

      const res = await fetch(`${baseUrl}/api/events/${editingEvent._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editForm.title.trim(),
          description: editForm.description.trim(),
          eventType: editForm.eventType,
          thumbnail: cleanThumbnail,
          location: editForm.location.trim(),
          eventDate: editForm.eventDate
            ? new Date(editForm.eventDate).toISOString()
            : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update event.");
      }

      setFeedback({
        type: "success",
        message: "Event updated and thumbnail URL cleaned successfully.",
      });
      setEditingEvent(null);
      await fetchMyEvents();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Unable to update event.",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteEvent = async (id) => {
    const token = getToken();
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      setDeletingId(id);
      setFeedback(null);

      const res = await fetch(`${baseUrl}/api/events/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to delete event.");
      }

      setEvents((prev) => prev.filter((item) => item._id !== id));
      setFeedback({
        type: "success",
        message: "Event deleted successfully.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Unable to delete event.",
      });
    } finally {
      setDeletingId(null);
    }
  };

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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Manage My Events
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Edit details or remove events that you created.
            </p>
          </div>

          <Link
            href="/create-event"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            + Create New Event
          </Link>
        </div>

        {feedback && (
          <div
            role="alert"
            className={`mt-6 rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div className="mt-6">
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, idx) => (
                <div
                  key={idx}
                  className="h-24 w-full rounded-2xl border border-slate-200 bg-white animate-pulse"
                />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <h2 className="text-lg font-semibold text-slate-900">
                You haven&apos;t created any events yet
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Start by creating a community initiative for volunteers to join.
              </p>
              <Link
                href="/create-event"
                className="mt-4 inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Create Event
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Event</th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {events.map((event) => {
                    const thumbSrc =
                      sanitizeImageUrl(event.thumbnail) ||
                      "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=200&q=80";

                    return (
                      <tr key={event._id} className="hover:bg-slate-50/70">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={thumbSrc}
                              alt={event.title}
                              className="h-12 w-16 rounded-lg object-cover shrink-0 bg-slate-100"
                            />
                            <div>
                              <Link
                                href={`/events/${event._id}`}
                                className="font-semibold text-slate-900 hover:text-emerald-600 line-clamp-1"
                              >
                                {event.title}
                              </Link>
                              <p className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                                {event.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            {event.eventType}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                          {formatDate(event.eventDate)}
                        </td>
                        <td className="py-4 px-4 text-slate-700">
                          {event.location}
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(event)}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                              Update
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEvent(event._id)}
                              disabled={deletingId === event._id}
                              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 transition-colors cursor-pointer"
                            >
                              {deletingId === event._id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

       
        {editingEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <h2 className="text-lg font-bold text-slate-900">
                  Update Event
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="text-sm font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleUpdateSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, title: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Event Type
                    </label>
                    <select
                      value={editForm.eventType}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, eventType: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      {EVENT_TYPE_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Event Date
                    </label>
                    <input
                      type="date"
                      required
                      value={editForm.eventDate}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, eventDate: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.location}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, location: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Thumbnail URL
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.thumbnail}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, thumbnail: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingEvent(null)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                  >
                    {savingEdit ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
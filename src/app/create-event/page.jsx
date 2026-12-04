"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ToastProvider";

const EVENT_TYPES = [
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
    const second = parts[1]?.replace(/[)\s>]+$/g, "");
    const first = parts[0]?.replace(/^[<\s]+|[\]\s>]+$/g, "");
    cleaned = second && second.startsWith("http") ? second : first;
  }
  return cleaned.replace(/^[<>\s]+|[<>\s]+$/g, "");
}

export default function CreateEventPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const [formData, setFormData] = useState({
    title: "",
    eventType: "Cleanup",
    eventDate: "",
    location: "",
    thumbnail: "",
    description: "",
  });
  const [minDate, setMinDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMinDate(new Date().toISOString().split("T")[0]);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("civicpulse_token");
    if (!token) {
      showToast("Please log in to create an event.", "error");
      router.push("/login");
    }
  }, [router, showToast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const token = localStorage.getItem("civicpulse_token");
    if (!token) {
      showToast("Session expired. Please log in again.", "error");
      router.push("/login");
      return;
    }

    const cleanThumbnail = sanitizeImageUrl(formData.thumbnail);

    if (
      !formData.title.trim() ||
      !formData.eventType ||
      !formData.eventDate ||
      !formData.location.trim() ||
      !cleanThumbnail ||
      !formData.description.trim()
    ) {
      const msg = "Please fill in all fields.";
      setError(msg);
      showToast(msg, "error");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${baseUrl}/api/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          title: formData.title.trim(),
          location: formData.location.trim(),
          thumbnail: cleanThumbnail,
          description: formData.description.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to create event.");
      }

      showToast("Event created successfully!");
      router.push("/events");
      router.refresh();
    } catch (err) {
      const msg = err.message || "Something went wrong.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-900 py-10 px-4">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <h1 className="text-2xl font-bold text-slate-900">Create New Event</h1>
        <p className="mt-1 text-sm text-slate-600">
          Publish an upcoming social development drive for volunteers to join.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Event Title
            </label>
            <input
              name="title"
              type="text"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="Hatirjheel Lakeside Cleanup Drive"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Event Type
              </label>
              <select
                name="eventType"
                value={formData.eventType}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Event Date
              </label>
              <input
                name="eventDate"
                type="date"
                {...(minDate ? { min: minDate } : {})}
                required
                value={formData.eventDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Location
            </label>
            <input
              name="location"
              type="text"
              required
              value={formData.location}
              onChange={handleChange}
              placeholder="Dhanmondi, Dhaka"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Thumbnail Image URL
            </label>
            <input
              name="thumbnail"
              type="url"
              required
              value={formData.thumbnail}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              name="description"
              rows={4}
              required
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the goals, schedule, and what volunteers should bring..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? "Publishing Event..." : "Create Event"}
          </button>
        </form>
      </div>
    </div>
  );
}
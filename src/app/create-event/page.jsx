"use client";

import React, { useState } from "react";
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

export default function CreateEventPage() {
  const router = useRouter();
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    eventType: "Cleanup",
    thumbnail: "",
    location: "",
    eventDate: "",
  });

  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null); // { type: "success" | "error", message: string }
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setFeedback(null);
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!formData.title.trim()) {
      nextErrors.title = "Event title is required.";
    }

    if (!formData.description.trim()) {
      nextErrors.description = "Event description is required.";
    }

    if (!formData.eventType.trim()) {
      nextErrors.eventType = "Please select an event type.";
    }

    if (!formData.thumbnail.trim()) {
      nextErrors.thumbnail = "Thumbnail image URL is required.";
    } else {
      try {
        new URL(formData.thumbnail.trim());
      } catch {
        nextErrors.thumbnail = "Please enter a valid image URL.";
      }
    }

    if (!formData.location.trim()) {
      nextErrors.location = "Location is required.";
    }

    if (!formData.eventDate) {
      nextErrors.eventDate = "Event date is required.";
    } else {
      const selectedDate = new Date(formData.eventDate);
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      if (Number.isNaN(selectedDate.getTime()) || selectedDate < todayStart) {
        nextErrors.eventDate = "Event date must be today or in the future.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("civicpulse_token") || localStorage.getItem("token")
        : null;

    if (!token) {
      setFeedback({
        type: "error",
        message: "You must be logged in to create an event. Redirecting to login...",
      });
      setTimeout(() => {
        router.push("/login");
      }, 1100);
      return;
    }

    try {
      setSubmitting(true);
      setFeedback(null);

      const res = await fetch(`${baseUrl}/api/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          description: formData.description.trim(),
          eventType: formData.eventType.trim(),
          thumbnail: formData.thumbnail.trim(),
          location: formData.location.trim(),
          eventDate: new Date(formData.eventDate).toISOString(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to create event.");
      }

      setFeedback({
        type: "success",
        message: "Event created successfully. Redirecting to Upcoming Events...",
      });

      setTimeout(() => {
        router.push("/events");
        router.refresh();
      }, 900);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Unable to create event.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-900 py-10 px-4">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Create Social Development Event
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Publish a future community event and invite local volunteers.
            </p>
          </div>
          <Link
            href="/manage-events"
            className="text-sm font-semibold text-emerald-600 hover:underline"
          >
            Manage Events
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

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5"
        >
          {/* Title */}
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Event Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Hatirjheel Lakeside Cleanup Drive"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.title}
              </p>
            )}
          </div>

          {/* Event Type & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="eventType"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Event Type
              </label>
              <select
                id="eventType"
                name="eventType"
                value={formData.eventType}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {EVENT_TYPE_OPTIONS.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.eventType && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.eventType}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="eventDate"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Event Date
              </label>
              <input
                id="eventDate"
                name="eventDate"
                type="date"
                value={formData.eventDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {errors.eventDate && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.eventDate}
                </p>
              )}
            </div>
          </div>

          {/* Location */}
          <div>
            <label
              htmlFor="location"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Location
            </label>
            <input
              id="location"
              name="location"
              type="text"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., Dhaka, Bangladesh"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {errors.location && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.location}
              </p>
            )}
          </div>

          {/* Thumbnail URL */}
          <div>
            <label
              htmlFor="thumbnail"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Thumbnail Image URL
            </label>
            <input
              id="thumbnail"
              name="thumbnail"
              type="url"
              value={formData.thumbnail}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {errors.thumbnail && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.thumbnail}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the goals, activities, and volunteer instructions..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.description}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? "Publishing Event..." : "Create Event"}
          </button>
        </form>
      </div>
    </div>
  );
}
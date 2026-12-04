"use client";

import React, { useState } from "react";
import Link from "next/link";

const FEATURES = [
  {
    title: "Local Cleanup Drives",
    desc: "Organize neighborhood park, canal, and street cleanup events with local volunteers.",
    badge: "Environment",
  },
  {
    title: "Tree Plantation",
    desc: "Restore urban greenery by coordinating sapling drives across schools and roadsides.",
    badge: "Sustainability",
  },
  {
    title: "Donation & Relief",
    desc: "Run transparent blood, winter clothes, and emergency food collection campaigns.",
    badge: "Community Care",
  },
  {
    title: "Free Skill & Education",
    desc: "Host weekend literacy, coding, and public health awareness workshops.",
    badge: "Empowerment",
  },
];

const GALLERY_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=800&q=80",
    caption: "Neighborhood Riverbank Cleanup",
  },
  {
    src: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
    caption: "City Tree Plantation Drive",
  },
  {
    src: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80",
    caption: "Community Food & Relief Distribution",
  },
  {
    src: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80",
    caption: "Youth Digital Literacy Camp",
  },
];

export default function HomePage() {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <div className="bg-slate-50 text-slate-900">

      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-xs font-semibold text-emerald-700">
              Together for Cleaner, Stronger Neighborhoods
            </span>
            <h1 className="mt-5 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Turn Local Goodwill into{" "}
              <span className="text-emerald-600">Real Community Action</span>
            </h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
              CivicPulse connects residents, student volunteers, and local
              organizers to plan cleanups, plantation drives, blood donations,
              and educational workshops in your area.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/events"
                className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors shadow-xs"
              >
                Explore Upcoming Events
              </Link>
              <Link
                href="/create-event"
                className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
              >
                Create an Event
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-md">
              <img
                src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1000&q=80"
                alt="Volunteers working together in a community event"
                className="h-80 sm:h-96 w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            How CivicPulse Empowers Communities
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Everything you need to launch a social initiative, track
            participation, and collaborate with neighbors.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                {item.badge}
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-16 px-4">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Community Impact Gallery
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Snapshots from recent citizen-led initiatives across the city.
              </p>
            </div>
            <Link
              href="/events"
              className="text-sm font-semibold text-emerald-600 hover:underline"
            >
              View All Drives →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GALLERY_IMAGES.map((img) => (
              <div
                key={img.caption}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
              >
                <img
                  src={img.src}
                  alt={img.caption}
                  className="h-52 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="bg-white p-3.5">
                  <p className="text-xs font-semibold text-slate-800">
                    {img.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-3xl bg-emerald-700 px-6 py-12 sm:px-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Never Miss a Weekend Drive
            </h2>
            <p className="mt-2 text-sm text-emerald-100">
              Subscribe to get weekly updates on upcoming cleanup, plantation,
              and donation events in your neighborhood.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="w-full max-w-md flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => {
                setNewsletterEmail(e.target.value);
                setSubscribed(false);
              }}
              placeholder="Enter your email address"
              className="flex-1 rounded-xl bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Subscribe
            </button>
          </form>
        </div>

        {subscribed && (
          <p className="mt-3 text-center text-sm font-medium text-emerald-700">
            Thanks for subscribing! You will receive upcoming CivicPulse event
            alerts.
          </p>
        )}
      </section>
    </div>
  );
}

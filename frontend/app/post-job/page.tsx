"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { ALL_CATEGORIES } from "@/lib/utils";
import type { CategoryTag } from "@/types";

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
const EXPERIENCE_LEVELS = [
  "Entry Level",
  "Mid Level",
  "Senior",
  "Staff / Principal",
  "Lead / Manager",
  "Director+",
];

export default function PostJobPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [selectedCategories, setSelectedCategories] = useState<CategoryTag[]>([]);
  const [error, setError] = useState("");

  const toggleCategory = (cat: CategoryTag) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("loading");
    setError("");

    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      companyName: data.get("companyName"),
      companyWebsite: data.get("companyWebsite"),
      contactEmail: data.get("contactEmail"),
      jobTitle: data.get("jobTitle"),
      location: data.get("location"),
      isRemote: data.get("isRemote") === "on",
      employmentType: data.get("employmentType"),
      experienceLevel: data.get("experienceLevel"),
      salaryMin: data.get("salaryMin") ? Number(data.get("salaryMin")) : null,
      salaryMax: data.get("salaryMax") ? Number(data.get("salaryMax")) : null,
      description: data.get("description"),
      applyUrl: data.get("applyUrl"),
      categoryTags: selectedCategories,
    };

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Submission failed");
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="container mx-auto max-w-2xl py-20 px-4 text-center">
        <CheckCircle2 size={56} className="text-green-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Job submitted!</h1>
        <p className="text-muted-foreground">
          We&apos;ll review your posting and publish it within 24 hours. You&apos;ll
          receive a confirmation at your contact email.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl py-12 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Post a Job</h1>
        <p className="text-muted-foreground">
          Reach thousands of engineers who specialize in Industry 4.0, IIoT,
          and Smart Manufacturing.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Company info */}
        <section className="bg-white border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-lg">Company</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Company name <span className="text-red-500">*</span>
              </label>
              <input
                name="companyName"
                required
                placeholder="Acme Robotics"
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Company website <span className="text-red-500">*</span>
              </label>
              <input
                name="companyWebsite"
                required
                type="url"
                placeholder="https://acmerobotics.com"
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">
              Contact email <span className="text-red-500">*</span>
            </label>
            <input
              name="contactEmail"
              required
              type="email"
              placeholder="hiring@acmerobotics.com"
              className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>
        </section>

        {/* Job details */}
        <section className="bg-white border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-lg">Role Details</h2>

          <div>
            <label className="block text-sm font-medium mb-1.5">
              Job title <span className="text-red-500">*</span>
            </label>
            <input
              name="jobTitle"
              required
              placeholder="Senior IIoT Engineer"
              className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Location</label>
              <input
                name="location"
                placeholder="Detroit, MI or Remote"
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Job Type</label>
              <select
                name="employmentType"
                defaultValue="Full-time"
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              >
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Experience Level</label>
              <select
                name="experienceLevel"
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              >
                <option value="">Not specified</option>
                {EXPERIENCE_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  name="isRemote"
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-300 text-brand-600"
                />
                <span className="text-sm font-medium">Remote OK</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Salary min (USD/yr)
              </label>
              <input
                name="salaryMin"
                type="number"
                min={0}
                placeholder="120000"
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Salary max (USD/yr)
              </label>
              <input
                name="salaryMax"
                type="number"
                min={0}
                placeholder="180000"
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="bg-white border rounded-xl p-6">
          <h2 className="font-semibold text-lg mb-1">Domain Tags</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Select all that apply. These help candidates find your role.
          </p>
          <div className="flex flex-wrap gap-2">
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs border font-medium transition-colors ${
                  selectedCategories.includes(cat)
                    ? "bg-brand-600 text-white border-brand-600"
                    : "hover:border-brand-400"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Description & apply URL */}
        <section className="bg-white border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-lg">Job Description & Apply</h2>

          <div>
            <label className="block text-sm font-medium mb-1.5">
              Job description <span className="text-red-500">*</span>
            </label>
            <textarea
              name="description"
              required
              rows={10}
              placeholder="Describe the role, responsibilities, and requirements…"
              className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 resize-y"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">
              Apply URL <span className="text-red-500">*</span>
            </label>
            <input
              name="applyUrl"
              required
              type="url"
              placeholder="https://jobs.acmerobotics.com/apply/senior-iiot"
              className="w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>
        </section>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-60 text-base"
        >
          {status === "loading" ? (
            <>
              <Loader2 size={18} className="animate-spin" /> Submitting…
            </>
          ) : (
            "Submit Job Posting"
          )}
        </button>

        <p className="text-xs text-muted-foreground text-center">
          All postings are reviewed within 24 hours. Basic listings are free
          during our beta.
        </p>
      </form>
    </div>
  );
}

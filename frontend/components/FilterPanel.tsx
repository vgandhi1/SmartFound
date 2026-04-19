"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { X } from "lucide-react";
import { ALL_CATEGORIES } from "@/lib/utils";
import type { CategoryTag, EmploymentType, ExperienceLevel, FundingStage } from "@/types";

const EMPLOYMENT_TYPES: EmploymentType[] = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
];

const EXPERIENCE_LEVELS: ExperienceLevel[] = [
  "Entry Level",
  "Mid Level",
  "Senior",
  "Staff / Principal",
  "Lead / Manager",
  "Director+",
];

const FUNDING_STAGES: FundingStage[] = [
  "Pre-Seed",
  "Seed",
  "Series A",
  "Series B",
  "Series C+",
  "Public",
];

interface FilterPanelProps {
  activeCategories: CategoryTag[];
  activeRemote: boolean;
  activeEmploymentType: EmploymentType | null;
  activeExperience: ExperienceLevel | null;
  activeFunding: FundingStage | null;
  activeLocation: string;
}

export function FilterPanel({
  activeCategories,
  activeRemote,
  activeEmploymentType,
  activeExperience,
  activeFunding,
  activeLocation,
}: FilterPanelProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    startTransition(() => router.push(`/jobs?${params.toString()}`));
  };

  const toggleCategory = (cat: CategoryTag) => {
    const params = new URLSearchParams(searchParams.toString());
    const existing = params.getAll("category");
    params.delete("category");
    if (existing.includes(cat)) {
      existing.filter((c) => c !== cat).forEach((c) => params.append("category", c));
    } else {
      [...existing, cat].forEach((c) => params.append("category", c));
    }
    params.delete("page");
    startTransition(() => router.push(`/jobs?${params.toString()}`));
  };

  const clearAll = () => {
    const params = new URLSearchParams();
    if (searchParams.get("q")) params.set("q", searchParams.get("q")!);
    startTransition(() => router.push(`/jobs?${params.toString()}`));
  };

  const hasFilters =
    activeCategories.length > 0 ||
    activeRemote ||
    activeEmploymentType ||
    activeExperience ||
    activeFunding ||
    activeLocation;

  return (
    <div className="bg-white border rounded-xl p-5 space-y-6 sticky top-20">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-sm">Filters</h2>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-brand-600 hover:text-brand-800 flex items-center gap-1"
          >
            <X size={11} /> Clear all
          </button>
        )}
      </div>

      {/* Remote */}
      <div>
        <label className="flex items-center gap-2.5 cursor-pointer group">
          <input
            type="checkbox"
            checked={activeRemote}
            onChange={() =>
              updateParam("remote", activeRemote ? null : "true")
            }
            className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-400 cursor-pointer"
          />
          <span className="text-sm font-medium group-hover:text-brand-700 transition-colors">
            Remote Only
          </span>
        </label>
      </div>

      {/* Location */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
          Location
        </h3>
        <input
          type="text"
          defaultValue={activeLocation}
          placeholder="City or state…"
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
          onBlur={(e) => updateParam("location", e.target.value || null)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              updateParam("location", (e.target as HTMLInputElement).value || null);
            }
          }}
        />
      </div>

      {/* Category tags */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
          Domain
        </h3>
        <div className="space-y-1.5 max-h-52 overflow-y-auto">
          {ALL_CATEGORIES.map((cat) => (
            <label
              key={cat}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <input
                type="checkbox"
                checked={activeCategories.includes(cat)}
                onChange={() => toggleCategory(cat)}
                className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-400 cursor-pointer"
              />
              <span className="text-sm group-hover:text-brand-700 transition-colors">
                {cat}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Employment type */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
          Job Type
        </h3>
        <div className="space-y-1.5">
          {EMPLOYMENT_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="employment_type"
                checked={activeEmploymentType === type}
                onChange={() =>
                  updateParam(
                    "employment_type",
                    activeEmploymentType === type ? null : type
                  )
                }
                className="w-4 h-4 border-gray-300 text-brand-600 focus:ring-brand-400 cursor-pointer"
              />
              <span className="text-sm group-hover:text-brand-700 transition-colors">
                {type}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Experience level */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
          Experience
        </h3>
        <div className="space-y-1.5">
          {EXPERIENCE_LEVELS.map((level) => (
            <label key={level} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="experience"
                checked={activeExperience === level}
                onChange={() =>
                  updateParam(
                    "experience",
                    activeExperience === level ? null : level
                  )
                }
                className="w-4 h-4 border-gray-300 text-brand-600 focus:ring-brand-400 cursor-pointer"
              />
              <span className="text-sm group-hover:text-brand-700 transition-colors">
                {level}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Funding stage */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
          Funding Stage
        </h3>
        <div className="space-y-1.5">
          {FUNDING_STAGES.map((stage) => (
            <label key={stage} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="funding"
                checked={activeFunding === stage}
                onChange={() =>
                  updateParam("funding", activeFunding === stage ? null : stage)
                }
                className="w-4 h-4 border-gray-300 text-brand-600 focus:ring-brand-400 cursor-pointer"
              />
              <span className="text-sm group-hover:text-brand-700 transition-colors">
                {stage}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

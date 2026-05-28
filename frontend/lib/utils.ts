import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CategoryTag } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatSalary(
  min: number | null,
  max: number | null,
  currency = "USD"
): string {
  if (!min && !max) return "Salary not specified";
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(n);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

export function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return `${Math.floor(diffDays / 30)} months ago`;
}

export const CATEGORY_COLORS: Record<CategoryTag, string> = {
  IIoT: "bg-blue-100 text-blue-800 border-blue-200",
  "Digital Twin": "bg-purple-100 text-purple-800 border-purple-200",
  MES: "bg-green-100 text-green-800 border-green-200",
  "SCADA to Cloud": "bg-orange-100 text-orange-800 border-orange-200",
  "Predictive Maintenance AI": "bg-red-100 text-red-800 border-red-200",
  "IT/OT Integration": "bg-teal-100 text-teal-800 border-teal-200",
  "Smart Factory": "bg-indigo-100 text-indigo-800 border-indigo-200",
  Robotics: "bg-yellow-100 text-yellow-800 border-yellow-200",
  "Edge Computing": "bg-cyan-100 text-cyan-800 border-cyan-200",
  "Computer Vision": "bg-pink-100 text-pink-800 border-pink-200",
  Firmware: "bg-gray-100 text-gray-800 border-gray-200",
  "PLCs & Embedded": "bg-lime-100 text-lime-800 border-lime-200",
  "Supply Chain Tech": "bg-amber-100 text-amber-800 border-amber-200",
  "EV / Battery Tech": "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export const ALL_CATEGORIES: CategoryTag[] = [
  "IIoT",
  "Digital Twin",
  "MES",
  "SCADA to Cloud",
  "Predictive Maintenance AI",
  "IT/OT Integration",
  "Smart Factory",
  "Robotics",
  "Edge Computing",
  "Computer Vision",
  "Firmware",
  "PLCs & Embedded",
  "Supply Chain Tech",
  "EV / Battery Tech",
];

// Free, key-less icon service. Used as a fallback when a company has no
// custom logo_url. DuckDuckGo's ip3 endpoint typically returns higher-quality
// icons than the standard /16x16 favicon, and is stable / no rate limit.
// (Clearbit's free logo.clearbit.com endpoint was discontinued.)
export function getCompanyLogoUrl(website: string): string {
  try {
    const domain = new URL(
      website.startsWith("http") ? website : `https://${website}`
    ).hostname.replace(/^www\./, "");
    return `https://icons.duckduckgo.com/ip3/${domain}.ico`;
  } catch {
    return "";
  }
}

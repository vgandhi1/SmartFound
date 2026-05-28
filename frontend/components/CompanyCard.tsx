"use client";

import Link from "next/link";
import Image from "next/image";
import { ExternalLink, Briefcase, TrendingUp } from "lucide-react";
import { getCompanyLogoUrl } from "@/lib/utils";
import type { Company } from "@/types";

interface CompanyCardProps {
  company: Company;
  jobCount: number;
}

const FUNDING_COLOR: Record<string, string> = {
  "Pre-Seed": "text-gray-600 bg-gray-50",
  Seed: "text-yellow-700 bg-yellow-50",
  "Series A": "text-blue-700 bg-blue-50",
  "Series B": "text-purple-700 bg-purple-50",
  "Series C+": "text-green-700 bg-green-50",
  Public: "text-emerald-700 bg-emerald-50",
  Bootstrapped: "text-orange-700 bg-orange-50",
};

export function CompanyCard({ company, jobCount }: CompanyCardProps) {
  const logoUrl = company.logo_url || getCompanyLogoUrl(company.website);

  return (
    <Link
      href={`/companies/${company.id}`}
      className="block bg-white border rounded-xl p-5 hover:border-brand-400 hover:shadow-md transition-all group"
    >
      <div className="flex items-start gap-4 mb-4">
        <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border flex-shrink-0">
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={company.name}
              fill
              className="object-contain p-2"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xl font-bold text-slate-400">
              {company.name[0]}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold group-hover:text-brand-700 transition-colors truncate">
            {company.name}
          </h3>
          <a
            href={company.website}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-xs text-muted-foreground hover:text-brand-600 flex items-center gap-1 w-fit"
          >
            {company.website.replace(/^https?:\/\/(www\.)?/, "")}
            <ExternalLink size={10} />
          </a>
        </div>
      </div>

      {company.description && (
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {company.description}
        </p>
      )}

      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          {company.funding_stage && (
            <span
              className={`px-2.5 py-1 rounded-full font-medium border ${
                FUNDING_COLOR[company.funding_stage] ?? "text-gray-600 bg-gray-50"
              }`}
            >
              <TrendingUp size={10} className="inline mr-1" />
              {company.funding_stage}
            </span>
          )}
        </div>
        <span className="flex items-center gap-1 text-brand-600 font-semibold">
          <Briefcase size={12} />
          {jobCount} open {jobCount === 1 ? "role" : "roles"}
        </span>
      </div>

      {company.industry_type && company.industry_type.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {company.industry_type.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}

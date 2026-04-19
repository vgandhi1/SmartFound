import Link from "next/link";
import Image from "next/image";
import { MapPin, Wifi, DollarSign, Building2, Clock } from "lucide-react";
import { CategoryPill } from "@/components/CategoryPill";
import { formatSalary, formatRelativeDate, getClearbitLogoUrl } from "@/lib/utils";
import type { Job } from "@/types";

interface JobCardProps {
  job: Job;
  hideCompany?: boolean;
}

export function JobCard({ job, hideCompany = false }: JobCardProps) {
  const company = job.company;
  const logoUrl = company?.logo_url || (company ? getClearbitLogoUrl(company.website) : "");

  return (
    <Link
      href={`/jobs/${job.id}`}
      className="block bg-white border rounded-xl p-5 hover:border-brand-400 hover:shadow-sm transition-all group"
    >
      <div className="flex items-start gap-4">
        {/* Company logo */}
        {!hideCompany && company && (
          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-slate-100 border flex-shrink-0 mt-0.5">
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt={company.name}
                fill
                className="object-contain p-2"
              />
            ) : (
              <Building2
                size={24}
                className="absolute inset-0 m-auto text-slate-400"
              />
            )}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-1">
            <div>
              <h3 className="font-semibold text-foreground group-hover:text-brand-700 transition-colors line-clamp-1">
                {job.title}
              </h3>
              {!hideCompany && company && (
                <p className="text-sm text-muted-foreground">{company.name}</p>
              )}
            </div>
            <span className="text-xs text-muted-foreground flex items-center gap-1 flex-shrink-0 mt-0.5">
              <Clock size={11} />
              {formatRelativeDate(job.posted_at)}
            </span>
          </div>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-2 mb-3">
            <span className="flex items-center gap-1">
              <MapPin size={12} />
              {job.is_remote
                ? job.location
                  ? `Remote · ${job.location}`
                  : "Remote"
                : job.location}
            </span>
            {job.is_remote && (
              <span className="flex items-center gap-1 text-green-700 font-medium">
                <Wifi size={12} /> Remote OK
              </span>
            )}
            {(job.salary_min || job.salary_max) && (
              <span className="flex items-center gap-1 text-green-700 font-medium">
                <DollarSign size={12} />
                {formatSalary(job.salary_min, job.salary_max, job.salary_currency)}
              </span>
            )}
            <span className="bg-slate-100 px-2 py-0.5 rounded-full">
              {job.employment_type}
            </span>
          </div>

          {/* Category tags */}
          <div className="flex flex-wrap gap-1.5">
            {job.category_tags.slice(0, 4).map((tag) => (
              <CategoryPill key={tag} tag={tag} size="sm" />
            ))}
            {job.category_tags.length > 4 && (
              <span className="text-xs text-muted-foreground self-center">
                +{job.category_tags.length - 4}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

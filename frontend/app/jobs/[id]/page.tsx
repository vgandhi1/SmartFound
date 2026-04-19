import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Clock,
  DollarSign,
  ExternalLink,
  Building2,
  Wifi,
  Briefcase,
  ArrowLeft,
} from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { CategoryPill } from "@/components/CategoryPill";
import { formatSalary, formatRelativeDate, getClearbitLogoUrl } from "@/lib/utils";
import type { Job } from "@/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: job } = await supabase
    .from("jobs")
    .select("title, company:companies(name)")
    .eq("id", id)
    .single();

  if (!job) return { title: "Job Not Found" };

  const company = Array.isArray(job.company) ? job.company[0] : job.company;
  return {
    title: `${job.title} at ${company?.name ?? ""}`,
    description: `Apply for ${job.title} at ${company?.name ?? ""} on SmartFound.`,
  };
}

export default async function JobDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: job } = await supabase
    .from("jobs")
    .select("*, company:companies(*)")
    .eq("id", id)
    .single();

  if (!job) notFound();

  const typedJob = job as unknown as Job;
  const company = typedJob.company!;
  const logoUrl = company.logo_url || getClearbitLogoUrl(company.website);

  // Fetch more jobs from same company
  const { data: relatedJobs } = await supabase
    .from("jobs")
    .select("id, title, location, is_remote, category_tags")
    .eq("company_id", company.id)
    .eq("is_active", true)
    .neq("id", id)
    .limit(3);

  return (
    <div className="container mx-auto max-w-5xl py-8 px-4">
      {/* Breadcrumb */}
      <Link
        href="/jobs"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ArrowLeft size={14} /> Back to jobs
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job header */}
          <div className="bg-white border rounded-xl p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-slate-100 border flex-shrink-0">
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt={company.name}
                    fill
                    className="object-contain p-2"
                    onError={() => {}}
                  />
                ) : (
                  <Building2
                    size={32}
                    className="absolute inset-0 m-auto text-slate-400"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold mb-1">{typedJob.title}</h1>
                <Link
                  href={`/companies/${company.id}`}
                  className="text-brand-600 hover:underline font-medium"
                >
                  {company.name}
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-4">
              <span className="flex items-center gap-1.5">
                <MapPin size={14} />
                {typedJob.is_remote
                  ? `Remote${typedJob.location ? ` · ${typedJob.location}` : ""}`
                  : typedJob.location}
              </span>
              {typedJob.is_remote && (
                <span className="flex items-center gap-1.5 text-green-700">
                  <Wifi size={14} /> Remote OK
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Briefcase size={14} />
                {typedJob.employment_type}
              </span>
              {(typedJob.salary_min || typedJob.salary_max) && (
                <span className="flex items-center gap-1.5 text-green-700">
                  <DollarSign size={14} />
                  {formatSalary(
                    typedJob.salary_min,
                    typedJob.salary_max,
                    typedJob.salary_currency
                  )}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Clock size={14} />
                Posted {formatRelativeDate(typedJob.posted_at)}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-5">
              {typedJob.category_tags.map((tag) => (
                <CategoryPill key={tag} tag={tag} asLink />
              ))}
            </div>

            <a
              href={typedJob.apply_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
            >
              Apply Now <ExternalLink size={16} />
            </a>
          </div>

          {/* Job description */}
          <div className="bg-white border rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">Job Description</h2>
            <div
              className="prose prose-sm max-w-none text-foreground leading-relaxed whitespace-pre-wrap"
            >
              {typedJob.description}
            </div>
          </div>

          {/* Tech stack */}
          {typedJob.tech_stack && typedJob.tech_stack.length > 0 && (
            <div className="bg-white border rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-3">Tech Stack</h2>
              <div className="flex flex-wrap gap-2">
                {typedJob.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="bg-slate-100 text-slate-700 text-sm px-3 py-1 rounded-full border"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Company card */}
          <div className="bg-white border rounded-xl p-5">
            <h3 className="font-semibold mb-3">About {company.name}</h3>
            {company.description && (
              <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
                {company.description}
              </p>
            )}
            <dl className="space-y-2 text-sm">
              {company.funding_stage && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Funding</dt>
                  <dd className="font-medium">{company.funding_stage}</dd>
                </div>
              )}
              {company.employee_count && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Team size</dt>
                  <dd className="font-medium">{company.employee_count}</dd>
                </div>
              )}
              {company.headquarters && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">HQ</dt>
                  <dd className="font-medium">{company.headquarters}</dd>
                </div>
              )}
            </dl>
            <div className="flex gap-2 mt-4">
              <Link
                href={`/companies/${company.id}`}
                className="flex-1 text-center text-sm border rounded-lg py-2 hover:bg-slate-50 transition-colors"
              >
                Company page
              </Link>
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center text-sm border rounded-lg py-2 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1"
              >
                Website <ExternalLink size={12} />
              </a>
            </div>
          </div>

          {/* More jobs at company */}
          {relatedJobs && relatedJobs.length > 0 && (
            <div className="bg-white border rounded-xl p-5">
              <h3 className="font-semibold mb-3">
                More at {company.name}
              </h3>
              <div className="space-y-3">
                {relatedJobs.map((rj) => (
                  <Link
                    key={rj.id}
                    href={`/jobs/${rj.id}`}
                    className="block hover:bg-slate-50 rounded-lg p-2 -mx-2 transition-colors"
                  >
                    <p className="font-medium text-sm">{rj.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {rj.is_remote ? "Remote" : rj.location}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, MapPin, Users, TrendingUp, ArrowLeft } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { JobCard } from "@/components/JobCard";
import { getClearbitLogoUrl } from "@/lib/utils";
import type { Company, Job } from "@/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: company } = await supabase
    .from("companies")
    .select("name")
    .eq("id", id)
    .single();
  if (!company) return { title: "Company Not Found" };
  return { title: `${company.name} — Jobs & Company Profile` };
}

export default async function CompanyDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: company } = await supabase
    .from("companies")
    .select("*")
    .eq("id", id)
    .single();

  if (!company) notFound();

  const { data: jobs } = await supabase
    .from("jobs")
    .select("*, company:companies(*)")
    .eq("company_id", id)
    .eq("is_active", true)
    .order("posted_at", { ascending: false });

  const typedCompany = company as unknown as Company;
  const logoUrl = typedCompany.logo_url || getClearbitLogoUrl(typedCompany.website);

  return (
    <div className="container mx-auto max-w-5xl py-8 px-4">
      <Link
        href="/companies"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft size={14} /> All companies
      </Link>

      {/* Company header */}
      <div className="bg-white border rounded-xl p-8 mb-8">
        <div className="flex items-start gap-6 mb-6">
          <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-100 border flex-shrink-0">
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt={typedCompany.name}
                fill
                className="object-contain p-3"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-slate-400">
                {typedCompany.name[0]}
              </div>
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-1">{typedCompany.name}</h1>
            <a
              href={typedCompany.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-600 hover:underline text-sm flex items-center gap-1 w-fit"
            >
              {typedCompany.website} <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {typedCompany.description && (
          <p className="text-muted-foreground mb-6 max-w-2xl leading-relaxed">
            {typedCompany.description}
          </p>
        )}

        <div className="flex flex-wrap gap-6 text-sm">
          {typedCompany.headquarters && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin size={15} />
              <span>{typedCompany.headquarters}</span>
            </div>
          )}
          {typedCompany.employee_count && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users size={15} />
              <span>{typedCompany.employee_count} employees</span>
            </div>
          )}
          {typedCompany.funding_stage && (
            <div className="flex items-center gap-2">
              <TrendingUp size={15} className="text-green-600" />
              <span className="font-medium text-green-700">
                {typedCompany.funding_stage}
              </span>
            </div>
          )}
        </div>

        {typedCompany.industry_type && typedCompany.industry_type.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {typedCompany.industry_type.map((tag) => (
              <span
                key={tag}
                className="bg-slate-100 text-slate-700 text-xs px-3 py-1 rounded-full border"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Open roles */}
      <div>
        <h2 className="text-xl font-bold mb-4">
          Open Roles ({jobs?.length ?? 0})
        </h2>
        {jobs && jobs.length > 0 ? (
          <div className="space-y-3">
            {(jobs as unknown as Job[]).map((job) => (
              <JobCard key={job.id} job={job} hideCompany />
            ))}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-12 border rounded-xl">
            No active openings right now. Check back soon.
          </div>
        )}
      </div>
    </div>
  );
}

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { CompanyCard } from "@/components/CompanyCard";
import type { Company } from "@/types";

export const metadata = {
  title: "Hard-Tech Companies Hiring Now",
  description:
    "Browse Industry 4.0 companies hiring software engineers for IIoT, Digital Twin, MES, and Smart Factory roles.",
};

interface PageProps {
  searchParams: Promise<{ funding?: string; industry?: string }>;
}

const FUNDING_STAGES = [
  "Pre-Seed",
  "Seed",
  "Series A",
  "Series B",
  "Series C+",
  "Public",
];

export default async function CompaniesPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const supabase = await createServerSupabaseClient();

  let query = supabase
    .from("companies")
    .select(
      "*, job_count:jobs(count)"
    )
    .order("name");

  if (sp.funding) {
    query = query.eq("funding_stage", sp.funding);
  }

  if (sp.industry) {
    query = query.contains("industry_type", [sp.industry]);
  }

  const { data: companies } = await query;

  return (
    <div className="container mx-auto max-w-6xl py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Hard-Tech Companies</h1>
        <p className="text-muted-foreground">
          {companies?.length ?? 0} companies building the physical internet
        </p>
      </div>

      {/* Funding filter pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        <a
          href="/companies"
          className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
            !sp.funding
              ? "bg-brand-600 text-white border-brand-600"
              : "hover:border-brand-400"
          }`}
        >
          All stages
        </a>
        {FUNDING_STAGES.map((stage) => (
          <a
            key={stage}
            href={`/companies?funding=${encodeURIComponent(stage)}`}
            className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
              sp.funding === stage
                ? "bg-brand-600 text-white border-brand-600"
                : "hover:border-brand-400"
            }`}
          >
            {stage}
          </a>
        ))}
      </div>

      {companies && companies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(companies as unknown as (Company & { job_count: { count: number }[] })[]).map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
              jobCount={company.job_count?.[0]?.count ?? 0}
            />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-20">
          No companies found.
        </p>
      )}
    </div>
  );
}

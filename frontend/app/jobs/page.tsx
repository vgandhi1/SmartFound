import { Suspense } from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { JobCard } from "@/components/JobCard";
import { FilterPanel } from "@/components/FilterPanel";
import { SearchBar } from "@/components/SearchBar";
import { Pagination } from "@/components/Pagination";
import type { Job, CategoryTag, EmploymentType, ExperienceLevel, FundingStage } from "@/types";

const PAGE_SIZE = 15;

interface PageProps {
  searchParams: Promise<{
    q?: string;
    category?: string | string[];
    location?: string;
    remote?: string;
    employment_type?: string;
    experience?: string;
    funding?: string;
    page?: string;
  }>;
}

export const metadata = {
  title: "Browse Industry 4.0 Jobs",
  description:
    "Search IIoT, Digital Twin, MES, SCADA, and Smart Factory engineering roles.",
};

export default async function JobsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const supabase = await createServerSupabaseClient();

  const page = Math.max(1, parseInt(sp.page ?? "1", 10));
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const categories = Array.isArray(sp.category)
    ? sp.category
    : sp.category
    ? [sp.category]
    : [];

  let query = supabase
    .from("jobs")
    .select("*, company:companies(*)", { count: "exact" })
    .eq("is_active", true)
    .order("posted_at", { ascending: false })
    .range(from, to);

  if (sp.q) {
    query = query.textSearch("search_vector", sp.q, {
      type: "websearch",
      config: "english",
    });
  }

  if (categories.length > 0) {
    query = query.overlaps("category_tags", categories);
  }

  if (sp.location) {
    query = query.ilike("location", `%${sp.location}%`);
  }

  if (sp.remote === "true") {
    query = query.eq("is_remote", true);
  }

  if (sp.employment_type) {
    query = query.eq("employment_type", sp.employment_type);
  }

  if (sp.experience) {
    query = query.eq("experience_level", sp.experience);
  }

  if (sp.funding) {
    query = query.eq("companies.funding_stage", sp.funding);
  }

  const { data: jobs, count } = await query;

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);

  return (
    <div className="container mx-auto max-w-7xl py-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Industry 4.0 Jobs</h1>
        <p className="text-muted-foreground">
          {count ?? 0} roles at hard-tech companies building the future of
          manufacturing
        </p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <SearchBar defaultValue={sp.q} />
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar filters */}
        <aside className="w-full lg:w-64 flex-shrink-0">
          <FilterPanel
            activeCategories={categories as CategoryTag[]}
            activeRemote={sp.remote === "true"}
            activeEmploymentType={
              (sp.employment_type as EmploymentType) ?? null
            }
            activeExperience={
              (sp.experience as ExperienceLevel) ?? null
            }
            activeFunding={(sp.funding as FundingStage) ?? null}
            activeLocation={sp.location ?? ""}
          />
        </aside>

        {/* Job list */}
        <div className="flex-1 min-w-0">
          <Suspense fallback={<div className="text-center py-10">Loading jobs…</div>}>
            {jobs && jobs.length > 0 ? (
              <>
                <div className="space-y-3">
                  {(jobs as unknown as Job[]).map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
                <div className="mt-8">
                  <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    baseUrl="/jobs"
                    searchParams={sp}
                  />
                </div>
              </>
            ) : (
              <div className="text-center py-20 text-muted-foreground">
                <p className="text-lg font-medium mb-2">No jobs found</p>
                <p className="text-sm">
                  Try adjusting your filters or search terms.
                </p>
              </div>
            )}
          </Suspense>
        </div>
      </div>
    </div>
  );
}

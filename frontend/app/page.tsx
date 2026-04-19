import Link from "next/link";
import { ArrowRight, Cpu, Factory, Zap, TrendingUp, Shield, Layers } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { JobCard } from "@/components/JobCard";
import { CategoryPill } from "@/components/CategoryPill";
import { NewsletterForm } from "@/components/NewsletterForm";
import { ALL_CATEGORIES } from "@/lib/utils";
import type { Job } from "@/types";

const STATS = [
  { label: "Active Roles", value: "500+" },
  { label: "Hard-Tech Companies", value: "120+" },
  { label: "New Jobs / Week", value: "40+" },
  { label: "Avg. Salary (Sr. IIoT)", value: "$165K" },
];

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  IIoT: Cpu,
  "Digital Twin": Layers,
  MES: Factory,
  "SCADA to Cloud": Zap,
  "Predictive Maintenance AI": TrendingUp,
  "IT/OT Integration": Shield,
};

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();

  const { data: featuredJobs } = await supabase
    .from("jobs")
    .select("*, company:companies(*)")
    .eq("is_active", true)
    .order("posted_at", { ascending: false })
    .limit(6);

  const { count: totalJobs } = await supabase
    .from("jobs")
    .select("*", { count: "exact", head: true })
    .eq("is_active", true);

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-900 via-blue-900 to-slate-900 text-white py-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm mb-6 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span>{totalJobs ?? 0} active roles across Industry 4.0</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
            Jobs for engineers
            <br />
            <span className="text-blue-300">who build physical things</span>
          </h1>

          <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-10">
            No more sifting through pure SaaS roles. SmartFound surfaces IIoT,
            Digital Twin, MES, SCADA, and Smart Factory positions at the
            world&apos;s best hard-tech companies.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 bg-white text-brand-900 font-semibold px-8 py-3.5 rounded-lg hover:bg-blue-50 transition-colors"
            >
              Browse Jobs <ArrowRight size={18} />
            </Link>
            <Link
              href="/companies"
              className="inline-flex items-center gap-2 border border-white/40 text-white font-semibold px-8 py-3.5 rounded-lg hover:bg-white/10 transition-colors backdrop-blur-sm"
            >
              View Companies
            </Link>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-b bg-white">
        <div className="container mx-auto grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0">
          {STATS.map((s) => (
            <div key={s.label} className="px-8 py-6 text-center">
              <div className="text-3xl font-bold text-brand-700">{s.value}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Category grid */}
      <section className="py-16 px-4 bg-slate-50">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3">
              Built for Industry 4.0 specialists
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Every role is tagged with the exact domain that matters to you —
              no generic &quot;software engineer&quot; noise.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {ALL_CATEGORIES.slice(0, 6).map((cat) => {
              const Icon = CATEGORY_ICONS[cat] ?? Cpu;
              return (
                <Link
                  key={cat}
                  href={`/jobs?category=${encodeURIComponent(cat)}`}
                  className="group bg-white border rounded-xl p-5 hover:border-brand-500 hover:shadow-md transition-all"
                >
                  <Icon
                    size={28}
                    className="text-brand-600 mb-3 group-hover:scale-110 transition-transform"
                  />
                  <h3 className="font-semibold text-foreground">{cat}</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Browse {cat} roles →
                  </p>
                </Link>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2 justify-center mt-6">
            {ALL_CATEGORIES.slice(6).map((cat) => (
              <CategoryPill key={cat} tag={cat} asLink />
            ))}
          </div>
        </div>
      </section>

      {/* Latest jobs */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Latest Openings</h2>
            <Link
              href="/jobs"
              className="text-brand-600 hover:text-brand-700 font-medium text-sm flex items-center gap-1"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {featuredJobs && featuredJobs.length > 0 ? (
            <div className="space-y-4">
              {(featuredJobs as unknown as Job[]).map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-12">
              Jobs are being loaded. Check back shortly.
            </p>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 px-4 bg-gradient-to-r from-brand-900 to-blue-900 text-white">
        <div className="container mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold mb-3">
            Get Industry 4.0 jobs in your inbox
          </h2>
          <p className="text-blue-200 mb-8">
            Weekly digest of the best IIoT, Digital Twin, and Smart Factory
            roles. Unsubscribe anytime.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}

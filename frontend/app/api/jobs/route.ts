import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const body = await req.json();

  const {
    companyName,
    companyWebsite,
    contactEmail,
    jobTitle,
    location,
    isRemote,
    employmentType,
    experienceLevel,
    salaryMin,
    salaryMax,
    description,
    applyUrl,
    categoryTags,
  } = body;

  if (!companyName || !jobTitle || !description || !applyUrl || !contactEmail) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();

  // Upsert company
  const { data: company, error: companyError } = await supabase
    .from("companies")
    .upsert(
      {
        name: companyName,
        website: companyWebsite ?? "",
        logo_url: null,
        description: null,
        industry_type: [],
        funding_stage: null,
        employee_count: null,
        headquarters: null,
      },
      { onConflict: "name" }
    )
    .select()
    .single();

  if (companyError || !company) {
    console.error("Company upsert error:", companyError);
    return NextResponse.json({ error: "Failed to create company" }, { status: 500 });
  }

  // Insert job with is_active: false for review
  const { error: jobError } = await supabase.from("jobs").insert({
    company_id: company.id,
    title: jobTitle,
    description,
    category_tags: categoryTags ?? [],
    location: location ?? "",
    is_remote: isRemote ?? false,
    apply_url: applyUrl,
    salary_min: salaryMin ?? null,
    salary_max: salaryMax ?? null,
    salary_currency: "USD",
    employment_type: employmentType ?? "Full-time",
    experience_level: experienceLevel ?? null,
    tech_stack: [],
    is_active: false, // Requires admin review
    source: "direct_post",
  });

  if (jobError) {
    console.error("Job insert error:", jobError);
    return NextResponse.json({ error: "Failed to create job" }, { status: 500 });
  }

  return NextResponse.json({ success: true }, { status: 201 });
}

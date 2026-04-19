export type CategoryTag =
  | "IIoT"
  | "Digital Twin"
  | "MES"
  | "SCADA to Cloud"
  | "Predictive Maintenance AI"
  | "IT/OT Integration"
  | "Smart Factory"
  | "Robotics"
  | "Edge Computing"
  | "Computer Vision"
  | "Firmware"
  | "PLCs & Embedded"
  | "Supply Chain Tech"
  | "EV / Battery Tech";

export type FundingStage =
  | "Pre-Seed"
  | "Seed"
  | "Series A"
  | "Series B"
  | "Series C+"
  | "Public"
  | "Bootstrapped";

export type EmploymentType =
  | "Full-time"
  | "Part-time"
  | "Contract"
  | "Internship";

export type ExperienceLevel =
  | "Entry Level"
  | "Mid Level"
  | "Senior"
  | "Staff / Principal"
  | "Lead / Manager"
  | "Director+";

export interface Company {
  id: string;
  name: string;
  website: string;
  logo_url: string | null;
  description: string | null;
  industry_type: string[];
  funding_stage: FundingStage | null;
  employee_count: string | null;
  headquarters: string | null;
  created_at: string;
}

export interface Job {
  id: string;
  company_id: string;
  title: string;
  description: string;
  category_tags: CategoryTag[];
  location: string;
  is_remote: boolean;
  apply_url: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  employment_type: EmploymentType;
  experience_level: ExperienceLevel | null;
  tech_stack: string[];
  posted_at: string;
  expires_at: string | null;
  is_active: boolean;
  source: string | null;
  company?: Company;
}

export interface SavedJob {
  user_id: string;
  job_id: string;
  saved_at: string;
  job?: Job;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  category_preferences: CategoryTag[];
  created_at: string;
}

export interface JobFilters {
  query: string;
  categories: CategoryTag[];
  location: string;
  is_remote: boolean | null;
  employment_type: EmploymentType | null;
  experience_level: ExperienceLevel | null;
  funding_stage: FundingStage | null;
}

export interface PaginatedResult<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

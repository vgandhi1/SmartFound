export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string;
          name: string;
          website: string;
          logo_url: string | null;
          description: string | null;
          industry_type: string[];
          funding_stage: string | null;
          employee_count: string | null;
          headquarters: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          website: string;
          logo_url?: string | null;
          description?: string | null;
          industry_type?: string[];
          funding_stage?: string | null;
          employee_count?: string | null;
          headquarters?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          website?: string;
          logo_url?: string | null;
          description?: string | null;
          industry_type?: string[];
          funding_stage?: string | null;
          employee_count?: string | null;
          headquarters?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      jobs: {
        Row: {
          id: string;
          company_id: string;
          title: string;
          description: string;
          category_tags: string[];
          location: string;
          is_remote: boolean;
          apply_url: string;
          salary_min: number | null;
          salary_max: number | null;
          salary_currency: string;
          employment_type: string;
          experience_level: string | null;
          tech_stack: string[];
          posted_at: string;
          expires_at: string | null;
          is_active: boolean;
          source: string | null;
          search_vector: unknown | null;
        };
        Insert: {
          id?: string;
          company_id: string;
          title: string;
          description: string;
          category_tags?: string[];
          location?: string;
          is_remote?: boolean;
          apply_url: string;
          salary_min?: number | null;
          salary_max?: number | null;
          salary_currency?: string;
          employment_type?: string;
          experience_level?: string | null;
          tech_stack?: string[];
          posted_at?: string;
          expires_at?: string | null;
          is_active?: boolean;
          source?: string | null;
        };
        Update: {
          id?: string;
          company_id?: string;
          title?: string;
          description?: string;
          category_tags?: string[];
          location?: string;
          is_remote?: boolean;
          apply_url?: string;
          salary_min?: number | null;
          salary_max?: number | null;
          salary_currency?: string;
          employment_type?: string;
          experience_level?: string | null;
          tech_stack?: string[];
          posted_at?: string;
          expires_at?: string | null;
          is_active?: boolean;
          source?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "jobs_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      saved_jobs: {
        Row: {
          user_id: string;
          job_id: string;
          saved_at: string;
        };
        Insert: {
          user_id: string;
          job_id: string;
          saved_at?: string;
        };
        Update: {
          user_id?: string;
          job_id?: string;
          saved_at?: string;
        };
        Relationships: [];
      };
      newsletter_subscribers: {
        Row: {
          id: string;
          email: string;
          category_preferences: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          category_preferences?: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          category_preferences?: string[];
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      search_jobs: {
        Args: { query: string };
        Returns: unknown;
      };
    };
    Enums: Record<string, never>;
  };
}

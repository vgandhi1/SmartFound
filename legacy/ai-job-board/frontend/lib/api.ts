// In production with Nginx, use relative URLs or configure NEXT_PUBLIC_API_URL
// For development, defaults to http://localhost:8000
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 
  (typeof window !== 'undefined' && window.location.origin.includes('localhost') 
    ? 'http://localhost:8000' 
    : '/api')

export interface JobMatch {
  id: number
  title: string
  company: string
  description: string
  location: string | null
  salary_min: number | null
  salary_max: number | null
  salary_currency: string
  posted_at: string
  created_at: string
  updated_at: string
  match_score: number
}

export interface SemanticSearchRequest {
  query: string
  limit?: number
}

export interface JobFitAnalysis {
  analysis_summary: string
  pros: string[]
  cons: string[]
}

export interface JobFitAnalysisResponse {
  job: JobMatch
  fit_analysis: JobFitAnalysis
}

export async function semanticSearch(
  query: string,
  limit: number = 10
): Promise<JobMatch[]> {
  const response = await fetch(`${API_BASE_URL}/search/semantic`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, limit }),
  })

  if (!response.ok) {
    throw new Error(`Search failed: ${response.statusText}`)
  }

  return response.json()
}

export async function analyzeJobFit(
  userQuery: string,
  jobId: number
): Promise<JobFitAnalysisResponse> {
  const response = await fetch(`${API_BASE_URL}/search/analyze-fit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ user_query: userQuery, job_id: jobId }),
  })

  if (!response.ok) {
    throw new Error(`Analysis failed: ${response.statusText}`)
  }

  return response.json()
}

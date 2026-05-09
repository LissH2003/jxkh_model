export interface Standards {
  public_affairs: StandardItem[]
  research: StandardItem[]
  teaching: StandardItem[]
  teaching_research: StandardItem[]
  competition: CompetitionItem[]
  job_requirements: JobRequirement[]
}

export interface StandardItem {
  id: number
  name: string
  score: number
  unit: string
  remark?: string
}

export interface CompetitionItem {
  id: number
  category: string
  name: string
  score: number
  unit: string
}

export interface JobRequirement {
  level: string
  teaching_min: number
  research_min: number
  service_min: number
}

export interface Application {
  id: string
  user_id: string
  year: number
  status: 'draft' | 'pending' | 'approved' | 'rejected'
  raw_data: any
  computed: any
  reject_reason?: string
  submitted_at?: string
  created_at: string
  updated_at: string
}

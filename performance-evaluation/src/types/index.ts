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
  status: 'draft' | 'submitted' | 'center_review' | 'office_review' | 'leader_review' | 'archived' | 'rejected'
  raw_data: any
  computed: any
  reject_reason?: string
  submitted_at?: string
  created_at: string
  updated_at: string
}

export type TeachingRecordStatus = 'pending' | 'confirmed' | 'adjusted'

export interface UndergraduateTeachingRecord {
  id: string
  academic_year: string
  semester: string
  department: string
  course_code: string
  course_name: string
  course_display: string
  class_no: string
  class_name: string
  work_no: string
  teacher_name: string
  title?: string
  credits: number
  admin_class_count: number
  total_hours: number
  lecture_hours: number
  experiment_hours: number
  actual_hours: number
  task_hours: number
  student_count: number
  is_combined: boolean
  combined_student_count: number
  source_workload: number
  inflated_workload: number
  lecture_workload: number
  experiment_workload: number
  homework_workload: number
  adjusted_workload?: number | null
  final_workload: number
  adjust_reason?: string
  adjusted_by?: string
  adjusted_at?: string
  status: TeachingRecordStatus
  raw?: Record<string, any>
}

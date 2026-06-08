import { createClient } from 'npm:@supabase/supabase-js@2'

export const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? Deno.env.get('PROJECT_URL') ?? ''
export const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('ANON_KEY') ?? ''
export const SUPABASE_SERVICE_ROLE_KEY =
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Deno.env.get('SERVICE_ROLE_KEY') ?? ''

export type AppRole = 'teacher' | 'center_reviewer' | 'office_reviewer' | 'leader' | 'admin'

export type RequestUser = {
  id: string
  email: string
  schoolKey: string
  role: AppRole
  fullName: string
  title: string
  jobLevel: string
  employeeNo: string
  orgName: string
  officeName: string
}

function getBearerToken(req: Request) {
  const auth = req.headers.get('Authorization') ?? ''
  return auth.replace(/^Bearer\s+/i, '').trim()
}

function normalizeRole(value: unknown): AppRole {
  const role = String(value || 'teacher')
  if (role === 'admin' || role === 'leader' || role === 'center_reviewer' || role === 'office_reviewer') {
    return role
  }
  if (role === 'reviewer') return 'office_reviewer'
  return 'teacher'
}

function pickName(email: string, meta: Record<string, unknown>) {
  return String(
    meta.full_name ||
      meta.name ||
      meta.display_name ||
      meta.real_name ||
      email.split('@')[0] ||
      '教师'
  )
}

export function createUserClient(req: Request) {
  const token = getBearerToken(req)
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    }
  })
}

export function createAdminClient() {
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
}

export async function requireUser(req: Request): Promise<RequestUser> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Supabase function secrets are not configured.')
  }

  const userClient = createUserClient(req)
  const adminClient = createAdminClient()
  const { data, error } = await userClient.auth.getUser()

  if (error || !data.user) {
    throw new Error('未登录或登录状态已失效')
  }

  const authUser = data.user
  const meta = (authUser.user_metadata || {}) as Record<string, unknown>
  const email = authUser.email || ''
  const schoolKey = String(meta.school_key || 'beike')
  const role = normalizeRole(meta.role)
  const fullName = pickName(email, meta)
  const title = String(meta.title || '教师')
  const jobLevel = String(meta.job_level || 'C3')
  const employeeNo = String(meta.employee_no || '')
  const orgName = String(meta.org_name || '')
  const officeName = String(meta.office_name || '')

  const { error: upsertError } = await adminClient.from('app_users').upsert(
    {
      id: authUser.id,
      school_key: schoolKey,
      full_name: fullName,
      employee_no: employeeNo || null,
      role,
      org_name: orgName || null,
      office_name: officeName || null,
      is_active: true,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'id' }
  )

  if (upsertError) {
    throw new Error(upsertError.message)
  }

  return {
    id: authUser.id,
    email,
    schoolKey,
    role,
    fullName,
    title,
    jobLevel,
    employeeNo,
    orgName,
    officeName
  }
}

export function getBearerFromRequest(req: Request) {
  return getBearerToken(req)
}

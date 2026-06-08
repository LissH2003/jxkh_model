import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'
import { createAdminClient, requireUser, type RequestUser } from '../_shared/auth.ts'
import { corsHeaders, jsonResponse } from '../_shared/cors.ts'

type ApplicationRow = {
  id: string
  school_key: string
  year: number
  teacher_id: string
  status: string
  current_step: number
  raw_payload: Record<string, unknown>
  total_score: number
  submitted_at: string | null
  archived_at: string | null
  created_at: string
  updated_at: string
}

function mapApplication(row: ApplicationRow, rejectReason = '') {
  return {
    id: row.id,
    user_id: row.teacher_id,
    teacher_id: row.teacher_id,
    school_key: row.school_key,
    year: row.year,
    status: row.status,
    current_step: row.current_step,
    raw_data: row.raw_payload || {},
    computed: {
      totalScore: Number(row.total_score || 0)
    },
    reject_reason: rejectReason,
    submitted_at: row.submitted_at,
    archived_at: row.archived_at,
    created_at: row.created_at,
    updated_at: row.updated_at
  }
}

async function getRejectReason(adminClient: ReturnType<typeof createAdminClient>, applicationId: string) {
  const { data } = await adminClient
    .from('workload_review_logs')
    .select('comment, action, created_at')
    .eq('application_id', applicationId)
    .in('action', ['reject', 'return'])
    .order('created_at', { ascending: false })
    .limit(1)

  return data?.[0]?.comment || ''
}

async function getMyApplication(
  adminClient: ReturnType<typeof createAdminClient>,
  user: RequestUser,
  year?: number
) {
  let query = adminClient
    .from('workload_applications')
    .select('*')
    .eq('teacher_id', user.id)
    .eq('school_key', user.schoolKey)
    .order('year', { ascending: false })
    .order('updated_at', { ascending: false })

  if (year) query = query.eq('year', year).limit(1)

  const { data, error } = await query
  if (error) throw new Error(error.message)

  if (year) {
    const row = (data?.[0] as ApplicationRow | undefined) || null
    if (!row) return null
    const rejectReason = await getRejectReason(adminClient, row.id)
    return mapApplication(row, rejectReason)
  }

  const rows = (data || []) as ApplicationRow[]
  const reasons = await Promise.all(rows.map((row) => getRejectReason(adminClient, row.id)))
  return rows.map((row, index) => mapApplication(row, reasons[index]))
}

async function saveDraft(req: Request, pathId: string) {
  const user = await requireUser(req)
  const adminClient = createAdminClient()
  const payload = await req.json()

  const year = Number(payload.year)
  if (!year) {
    throw new Error('缺少考核年度')
  }

  const rawData = payload.raw_data || {}
  const totalScore = Number(payload.computed?.totalScore || payload.total_score || 0)

  let existing: ApplicationRow | null = null
  if (pathId && pathId !== 'new') {
    const { data, error } = await adminClient
      .from('workload_applications')
      .select('*')
      .eq('id', pathId)
      .eq('teacher_id', user.id)
      .maybeSingle()
    if (error) throw new Error(error.message)
    existing = data as ApplicationRow | null
  }

  if (!existing) {
    const { data, error } = await adminClient
      .from('workload_applications')
      .select('*')
      .eq('teacher_id', user.id)
      .eq('school_key', user.schoolKey)
      .eq('year', year)
      .maybeSingle()
    if (error) throw new Error(error.message)
    existing = data as ApplicationRow | null
  }

  if (existing && !['draft', 'rejected'].includes(existing.status)) {
    throw new Error('当前申请已进入审核流程，暂不可覆盖草稿')
  }

  const draftPayload = {
    school_key: user.schoolKey,
    year,
    teacher_id: user.id,
    status: 'draft',
    current_step: 0,
    raw_payload: rawData,
    total_score: totalScore,
    updated_at: new Date().toISOString()
  }

  const { data, error } = existing
    ? await adminClient
        .from('workload_applications')
        .update(draftPayload)
        .eq('id', existing.id)
        .select('*')
        .single()
    : await adminClient
        .from('workload_applications')
        .insert(draftPayload)
        .select('*')
        .single()

  if (error) throw new Error(error.message)

  return jsonResponse({
    success: true,
    data: mapApplication(data as ApplicationRow)
  })
}

async function submit(req: Request, pathId: string) {
  const user = await requireUser(req)
  const adminClient = createAdminClient()

  const { data: existing, error: fetchError } = await adminClient
    .from('workload_applications')
    .select('*')
    .eq('id', pathId)
    .eq('teacher_id', user.id)
    .maybeSingle()

  if (fetchError) throw new Error(fetchError.message)
  if (!existing) {
    throw new Error('未找到待提交的申请')
  }
  if (!['draft', 'rejected'].includes(existing.status)) {
    return jsonResponse({
      success: true,
      data: mapApplication(existing as ApplicationRow)
    })
  }

  const nextStatus = 'submitted'
  const { data, error } = await adminClient
    .from('workload_applications')
    .update({
      status: nextStatus,
      current_step: 1,
      submitted_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq('id', pathId)
    .select('*')
    .single()

  if (error) throw new Error(error.message)

  await adminClient.from('workload_review_logs').insert({
    application_id: pathId,
    action: 'submit',
    from_status: existing.status,
    to_status: nextStatus,
    reviewer_id: user.id,
    reviewer_role: user.role,
    comment: '教师提交申请'
  })

  return jsonResponse({
    success: true,
    data: mapApplication(data as ApplicationRow)
  })
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const adminClient = createAdminClient()
    const user = await requireUser(req)
    const url = new URL(req.url)
    const path = url.pathname.replace(/^.*\/applications/, '') || '/'

    if (req.method === 'GET' && path === '/my') {
      const year = Number(url.searchParams.get('year') || '')
      const data = await getMyApplication(adminClient, user, Number.isFinite(year) && year > 0 ? year : undefined)
      return jsonResponse(data)
    }

    const matched = path.match(/^\/([^/]+)\/(save-draft|submit)$/)
    if (matched?.[2] === 'save-draft' && req.method === 'POST') {
      return await saveDraft(req, decodeURIComponent(matched[1]))
    }
    if (matched?.[2] === 'submit' && req.method === 'POST') {
      return await submit(req, decodeURIComponent(matched[1]))
    }

    return jsonResponse({ message: 'Not found' }, 404)
  } catch (error) {
    return jsonResponse({ message: error instanceof Error ? error.message : 'Unknown error' }, 400)
  }
})

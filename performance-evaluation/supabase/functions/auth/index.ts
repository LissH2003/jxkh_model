import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'
import { corsHeaders, jsonResponse } from '../_shared/cors.ts'
import { getBearerFromRequest, requireUser } from '../_shared/auth.ts'

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)
    const path = url.pathname.replace(/^.*\/auth/, '') || '/'

    if (req.method === 'GET' && path === '/me') {
      const user = await requireUser(req)
      return jsonResponse({
        token: getBearerFromRequest(req),
        userInfo: {
          id: user.id,
          name: user.fullName,
          full_name: user.fullName,
          email: user.email,
          role: user.role,
          title: user.title,
          job_level: user.jobLevel,
          employee_no: user.employeeNo,
          org_name: user.orgName,
          office_name: user.officeName,
          school_key: user.schoolKey
        }
      })
    }

    return jsonResponse({ message: 'Not found' }, 404)
  } catch (error) {
    return jsonResponse({ message: error instanceof Error ? error.message : 'Unknown error' }, 401)
  }
})

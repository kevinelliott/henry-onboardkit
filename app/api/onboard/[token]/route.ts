import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const serviceClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params

  const { data: onboarding, error } = await serviceClient
    .from('onboardings')
    .select(`
      id,
      employee_name,
      employee_role,
      start_date,
      status,
      token,
      onboarding_tasks (
        id,
        title,
        description,
        task_type,
        due_date,
        required,
        completed,
        completed_at,
        position
      )
    `)
    .eq('token', token)
    .single()

  if (error || !onboarding) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const tasks = (onboarding.onboarding_tasks || [])
    .sort((a: any, b: any) => a.position - b.position)

  return NextResponse.json({
    id: onboarding.id,
    employee_name: onboarding.employee_name,
    employee_role: onboarding.employee_role,
    start_date: onboarding.start_date,
    tasks,
  })
}

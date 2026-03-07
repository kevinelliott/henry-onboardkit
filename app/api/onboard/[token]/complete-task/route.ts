import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const serviceClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const { taskId, completed } = await request.json()

  if (!taskId) {
    return NextResponse.json({ error: 'taskId required' }, { status: 400 })
  }

  // Verify the token is valid and get the onboarding
  const { data: onboarding, error: onboardingError } = await serviceClient
    .from('onboardings')
    .select('id')
    .eq('token', token)
    .single()

  if (onboardingError || !onboarding) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 404 })
  }

  // Update the task (verify it belongs to this onboarding)
  const { error: updateError } = await serviceClient
    .from('onboarding_tasks')
    .update({
      completed: !!completed,
      completed_at: completed ? new Date().toISOString() : null,
    })
    .eq('id', taskId)
    .eq('onboarding_id', onboarding.id)

  if (updateError) {
    return NextResponse.json({ error: 'Update failed' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

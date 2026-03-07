'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { Plus, Users, CheckCircle, Clock, ArrowRight } from 'lucide-react'

type Onboarding = {
  id: string
  employee_name: string
  employee_role: string
  employee_email: string
  status: string
  start_date: string
  token: string
  task_count: number
  completed_count: number
}

export default function DashboardPage() {
  const [onboardings, setOnboardings] = useState<Onboarding[]>([])
  const [loading, setLoading] = useState(true)
  const [orgId, setOrgId] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: profile } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('id', user.id)
      .single()

    if (!profile?.org_id) { setLoading(false); return }
    setOrgId(profile.org_id)

    const { data: raw } = await supabase
      .from('onboardings')
      .select('*, onboarding_tasks(id, completed)')
      .eq('org_id', profile.org_id)
      .eq('status', 'active')
      .order('created_at', { ascending: false })

    const mapped = (raw || []).map((o: any) => ({
      id: o.id,
      employee_name: o.employee_name,
      employee_role: o.employee_role || 'New Hire',
      employee_email: o.employee_email || '',
      status: o.status,
      start_date: o.start_date,
      token: o.token,
      task_count: o.onboarding_tasks?.length || 0,
      completed_count: o.onboarding_tasks?.filter((t: any) => t.completed).length || 0,
    }))

    setOnboardings(mapped)
    setLoading(false)
  }

  const stats = {
    active: onboardings.length,
    completed: onboardings.filter(o => o.completed_count === o.task_count && o.task_count > 0).length,
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-full">
        <div className="text-gray-400 text-sm">Loading...</div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Track your active onboardings</p>
        </div>
        <Link
          href="/dashboard/new"
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Onboarding
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stats.active}</div>
              <div className="text-xs text-gray-500">Active onboardings</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stats.completed}</div>
              <div className="text-xs text-gray-500">Fully completed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Onboardings list */}
      {onboardings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-16 text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Users className="w-6 h-6 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">No active onboardings</h3>
          <p className="text-gray-500 text-sm mb-6">Create your first onboarding to get started</p>
          <Link
            href="/dashboard/new"
            className="inline-flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Onboarding
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {onboardings.map(o => {
            const pct = o.task_count > 0 ? Math.round((o.completed_count / o.task_count) * 100) : 0
            const isComplete = pct === 100 && o.task_count > 0
            return (
              <Link
                key={o.id}
                href={`/dashboard/${o.id}`}
                className="block bg-white rounded-xl border border-gray-100 p-5 hover:border-emerald-200 hover:shadow-sm transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${isComplete ? 'bg-emerald-500' : 'bg-emerald-600'}`}>
                      {o.employee_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{o.employee_name}</div>
                      <div className="text-sm text-gray-500">{o.employee_role}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="flex items-center gap-1.5 text-sm text-gray-500">
                        {isComplete ? (
                          <><CheckCircle className="w-4 h-4 text-emerald-500" /><span className="text-emerald-600 font-medium">Complete</span></>
                        ) : (
                          <><Clock className="w-4 h-4" />{o.completed_count}/{o.task_count} tasks</>
                        )}
                      </div>
                      <div className="mt-1.5 w-32 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${isComplete ? 'bg-emerald-500' : 'bg-emerald-400'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-300" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

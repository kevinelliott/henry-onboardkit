'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { CheckSquare, Plus, ChevronRight, LogOut, Users, Clock } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

type Plan = { id: string; employee_name: string; role: string; start_date: string; status: string; portal_token: string; task_count?: number; completed_count?: number }

export default function Dashboard() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{email?: string}|null>(null)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) { router.push('/login'); return }
      setUser(data.session.user)
      supabase.from('onboarding_plans').select('*').eq('user_id', data.session.user.id).order('created_at', { ascending: false })
        .then(({ data: p }) => { setPlans(p || []); setLoading(false) })
    })
  }, [router])

  const statusBadge = (s: string) => ({ active: 'bg-emerald-50 text-emerald-700', completed: 'bg-blue-50 text-blue-700', draft: 'bg-gray-100 text-gray-600' }[s] || 'bg-gray-100 text-gray-600')

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="text-gray-500">Loading...</div></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2"><CheckSquare className="w-6 h-6 text-emerald-600" /><span className="font-bold text-gray-900">OnboardKit</span></div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{user?.email}</span>
            <button onClick={async () => { await supabase.auth.signOut(); router.push('/') }} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"><LogOut className="w-4 h-4" />Sign out</button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="text-xs text-gray-500 mb-1 flex items-center gap-1.5"><Users className="w-3.5 h-3.5"/>Active Onboardings</div>
            <div className="text-2xl font-bold text-gray-900">{plans.filter(p=>p.status==='active').length}</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="text-xs text-gray-500 mb-1 flex items-center gap-1.5"><CheckSquare className="w-3.5 h-3.5"/>Completed</div>
            <div className="text-2xl font-bold text-gray-900">{plans.filter(p=>p.status==='completed').length}</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="text-xs text-gray-500 mb-1 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5"/>Total Plans</div>
            <div className="text-2xl font-bold text-gray-900">{plans.length}</div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-900">Onboarding Plans</h1>
          <Link href="/dashboard/plans/new" className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors flex items-center gap-1.5">
            <Plus className="w-4 h-4"/>New Plan
          </Link>
        </div>

        {plans.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
            <Users className="w-10 h-10 text-gray-300 mx-auto mb-4"/>
            <h3 className="font-semibold text-gray-900 mb-2">No onboarding plans yet</h3>
            <p className="text-gray-500 text-sm mb-6">Create your first plan and send your new hire a link to get started.</p>
            <Link href="/dashboard/plans/new" className="bg-emerald-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors inline-flex items-center gap-2"><Plus className="w-4 h-4"/>Create Plan</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {plans.map(plan => (
              <Link key={plan.id} href={`/dashboard/plans/${plan.id}`} className="block bg-white rounded-xl border border-gray-100 p-5 hover:border-emerald-200 hover:shadow-sm transition-all group">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-gray-900">{plan.employee_name}</div>
                    <div className="text-sm text-gray-500 mt-0.5">{plan.role} · Starts {new Date(plan.start_date).toLocaleDateString()}</div>
                    <div className="flex items-center gap-3 mt-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge(plan.status)}`}>{plan.status}</span>
                      {plan.status === 'active' && (
                        <a href={`/onboard/${plan.portal_token}`} target="_blank" className="text-xs text-emerald-600 hover:underline" onClick={e=>e.stopPropagation()}>Employee portal →</a>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-emerald-400 transition-colors"/>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

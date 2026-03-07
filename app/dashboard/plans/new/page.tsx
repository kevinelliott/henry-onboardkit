'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { CheckSquare, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const TEMPLATES: Record<string, string[]> = {
  'Software Engineer': ['Complete I-9 and tax forms','Set up laptop and dev environment','Join Slack & GitHub org','Read engineering handbook','Schedule 1:1s with team leads','Complete security training','Ship first PR by end of week 1'],
  'Sales Rep': ['Complete HR paperwork','CRM access and training','Shadow 3 customer calls','Review sales playbook','Complete product certification','Set up pipeline targets','First outbound calls by day 10'],
  'Restaurant Staff': ['Complete food handler certification','Health and safety orientation','Uniform and equipment pickup','Shadow experienced staff x3 shifts','POS system training','Review allergen protocols','Solo shift sign-off'],
  'Custom': [],
}

export default function NewPlan() {
  const [form, setForm] = useState({ employee_name: '', role: '', employee_email: '', start_date: new Date().toISOString().slice(0,10) })
  const [template, setTemplate] = useState('Custom')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    const { data: session } = await supabase.auth.getSession()
    if (!session.session) { router.push('/login'); return }
    const token = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)
    const { data: plan, error: pe } = await supabase.from('onboarding_plans').insert({
      user_id: session.session.user.id, employee_name: form.employee_name, role: form.role,
      employee_email: form.employee_email, start_date: form.start_date, status: 'active', portal_token: token
    }).select().single()
    if (pe) { setError(pe.message); setLoading(false); return }
    const tasks = TEMPLATES[template] || []
    if (tasks.length > 0) {
      await supabase.from('onboarding_tasks').insert(tasks.map((t, i) => ({ plan_id: plan.id, title: t, order_index: i, completed: false })))
    }
    router.push(`/dashboard/plans/${plan.id}`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-3">
          <CheckSquare className="w-6 h-6 text-emerald-600"/><span className="font-bold text-gray-900">OnboardKit</span>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-6 py-8">
        <Link href="/dashboard" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6"><ArrowLeft className="w-4 h-4"/>Back</Link>
        <h1 className="text-2xl font-bold text-gray-900 mb-8">New Onboarding Plan</h1>
        <div className="bg-white rounded-2xl border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <div className="bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Employee Name</label>
              <input type="text" value={form.employee_name} onChange={e=>setForm({...form, employee_name: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" placeholder="Jane Smith" required/>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Role / Title</label>
                <input type="text" value={form.role} onChange={e=>setForm({...form, role: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" placeholder="Software Engineer" required/>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Start Date</label>
                <input type="date" value={form.start_date} onChange={e=>setForm({...form, start_date: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" required/>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Employee Email (optional)</label>
              <input type="email" value={form.employee_email} onChange={e=>setForm({...form, employee_email: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" placeholder="jane@example.com"/>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Start from Template</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.keys(TEMPLATES).map(t => (
                  <button type="button" key={t} onClick={() => setTemplate(t)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors text-left ${template === t ? 'bg-emerald-50 border-emerald-400 text-emerald-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                    {t}
                    {TEMPLATES[t].length > 0 && <span className="ml-1.5 text-xs opacity-60">({TEMPLATES[t].length} tasks)</span>}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors">
              {loading ? 'Creating...' : 'Create Onboarding Plan'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

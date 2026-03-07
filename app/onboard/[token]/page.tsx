'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { CheckSquare, Check } from 'lucide-react'
import { useParams } from 'next/navigation'

type Plan = { id: string; employee_name: string; role: string; start_date: string }
type Task = { id: string; title: string; description: string; due_days: number; completed: boolean; order_index: number }

const DEMO_PLAN: Plan = { id: 'demo', employee_name: 'Alex Rivera', role: 'Software Engineer', start_date: '2026-03-09' }
const DEMO_TASKS: Task[] = [
  { id: '1', title: 'Complete I-9 and tax forms', description: 'HR will email you a DocuSign link. Complete within 24 hours of start.', due_days: 1, completed: true, order_index: 0 },
  { id: '2', title: 'Set up laptop and dev environment', description: 'Follow the setup guide in the #onboarding Slack channel.', due_days: 2, completed: true, order_index: 1 },
  { id: '3', title: 'Join Slack & GitHub org', description: 'Check your email for invites. Ping @onboarding-bot to verify access.', due_days: 2, completed: false, order_index: 2 },
  { id: '4', title: 'Schedule 1:1s with team leads', description: 'Book 30-min intros with your manager, tech lead, and product counterpart.', due_days: 5, completed: false, order_index: 3 },
  { id: '5', title: 'Read engineering handbook', description: 'Focus on: Deploy process, Code review guidelines, On-call rotation.', due_days: 5, completed: false, order_index: 4 },
  { id: '6', title: 'Complete security training', description: 'Link in your email from security@company.com. Takes about 45 minutes.', due_days: 7, completed: false, order_index: 5 },
  { id: '7', title: 'Ship first PR by end of week 1', description: 'Pick a "good first issue" from the engineering board and submit a PR.', due_days: 7, completed: false, order_index: 6 },
]

export default function EmployeePortal() {
  const params = useParams()
  const token = params.token as string
  const isDemo = token === 'demo'

  const [plan, setPlan] = useState<Plan|null>(isDemo ? DEMO_PLAN : null)
  const [tasks, setTasks] = useState<Task[]>(isDemo ? DEMO_TASKS : [])
  const [loading, setLoading] = useState(!isDemo)
  const [saving, setSaving] = useState<string|null>(null)

  useEffect(() => {
    if (isDemo) return
    supabase.from('onboarding_plans').select('*').eq('portal_token', token).single()
      .then(({ data: p }) => {
        if (p) {
          setPlan(p)
          supabase.from('onboarding_tasks').select('*').eq('plan_id', p.id).order('order_index')
            .then(({ data: t }) => { setTasks(t || []) })
        }
        setLoading(false)
      })
  }, [token, isDemo])

  const toggleTask = async (task: Task) => {
    if (isDemo) {
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t))
      return
    }
    setSaving(task.id)
    await supabase.from('onboarding_tasks').update({ completed: !task.completed }).eq('id', task.id)
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t))
    setSaving(null)
  }

  const completedCount = tasks.filter(t => t.completed).length
  const pct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0
  const allDone = completedCount === tasks.length && tasks.length > 0

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="text-gray-500">Loading your onboarding...</div></div>
  if (!plan) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <div className="text-4xl mb-4">🔒</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Portal not found</h2>
        <p className="text-gray-500 text-sm">This link may have expired. Contact your HR team for a new one.</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-emerald-600 py-2 text-center">
        <div className="flex items-center justify-center gap-2">
          <CheckSquare className="w-4 h-4 text-emerald-100"/>
          <span className="text-white text-sm font-medium">OnboardKit — Your Onboarding Portal</span>
          {isDemo && <span className="bg-emerald-700 text-emerald-100 text-xs px-2 py-0.5 rounded-full ml-1">DEMO</span>}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
          <div className="text-2xl mb-2">👋</div>
          <h1 className="text-xl font-bold text-gray-900 mb-1">Welcome, {plan.employee_name}!</h1>
          <div className="text-sm text-gray-500">{plan.role} · Starting {new Date(plan.start_date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-600 font-medium">{completedCount} of {tasks.length} tasks complete</span>
              <span className="font-bold text-emerald-600">{pct}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-3">
              <div className="bg-emerald-500 h-3 rounded-full transition-all duration-500" style={{ width: `${pct}%` }}/>
            </div>
          </div>
        </div>

        {allDone && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-6 text-center">
            <div className="text-4xl mb-2">🎉</div>
            <div className="font-bold text-emerald-700 text-lg mb-1">You&apos;re all set!</div>
            <div className="text-sm text-emerald-600">Every task is complete. You&apos;re ready to hit the ground running.</div>
          </div>
        )}

        {/* Tasks */}
        <div className="space-y-3">
          {tasks.map(task => (
            <button key={task.id} onClick={() => toggleTask(task)} disabled={saving === task.id}
              className={`w-full text-left bg-white rounded-xl border px-5 py-4 flex items-start gap-4 hover:shadow-sm transition-all ${task.completed ? 'border-emerald-100 bg-emerald-50/20' : 'border-gray-100 hover:border-emerald-200'}`}>
              <div className={`w-6 h-6 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors ${task.completed ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300'}`}>
                {task.completed && <Check className="w-3.5 h-3.5 text-white"/>}
              </div>
              <div className="flex-1">
                <div className={`font-medium text-sm ${task.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>{task.title}</div>
                {task.description && <div className="text-xs text-gray-500 mt-1 leading-relaxed">{task.description}</div>}
                <div className="text-xs text-gray-400 mt-1.5">Due by day {task.due_days}</div>
              </div>
              {saving === task.id && <div className="text-xs text-gray-400 mt-1">Saving...</div>}
            </button>
          ))}
        </div>

        <div className="mt-8 text-center text-xs text-gray-400">
          Powered by <a href="/" className="text-emerald-500 hover:underline">OnboardKit</a>
        </div>
      </div>
    </div>
  )
}

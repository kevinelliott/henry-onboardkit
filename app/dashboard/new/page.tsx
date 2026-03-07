'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Copy, CheckCircle, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

type Task = {
  title: string
  description: string
  task_type: 'checkbox' | 'upload'
  due_days_offset: number
  required: boolean
}

const defaultTasks: Task[] = [
  { title: 'Complete I-9 Employment Eligibility Verification', description: 'Fill out Form I-9 with HR.', task_type: 'checkbox', due_days_offset: 1, required: true },
  { title: 'Set up work email and accounts', description: 'Check your email for invitations to Slack, Notion, etc.', task_type: 'checkbox', due_days_offset: 1, required: true },
  { title: 'Review employee handbook', description: 'Read through the company policies and procedures.', task_type: 'checkbox', due_days_offset: 3, required: true },
  { title: 'Complete benefits enrollment', description: 'Sign up for health, dental, and vision within the enrollment window.', task_type: 'checkbox', due_days_offset: 5, required: true },
  { title: 'Schedule 1:1 with your manager', description: 'Book an intro meeting in the first week.', task_type: 'checkbox', due_days_offset: 3, required: false },
]

export default function NewOnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [orgId, setOrgId] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [employee, setEmployee] = useState({ name: '', email: '', role: '', start_date: new Date().toISOString().split('T')[0] })
  const [tasks, setTasks] = useState<Task[]>(defaultTasks)
  const [newTask, setNewTask] = useState('')
  const [loading, setLoading] = useState(false)
  const [createdToken, setCreatedToken] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      setUserId(user.id)
      const { data: profile } = await supabase.from('profiles').select('org_id').eq('id', user.id).single()
      if (profile?.org_id) setOrgId(profile.org_id)
    })
  }, [])

  const addTask = () => {
    if (!newTask.trim()) return
    setTasks([...tasks, { title: newTask.trim(), description: '', task_type: 'checkbox', due_days_offset: 7, required: true }])
    setNewTask('')
  }

  const removeTask = (i: number) => setTasks(tasks.filter((_, idx) => idx !== i))

  const handleCreate = async () => {
    if (!orgId || !userId) return
    setLoading(true)

    const startDate = new Date(employee.start_date)

    const { data: onboarding, error } = await supabase
      .from('onboardings')
      .insert({
        org_id: orgId,
        created_by: userId,
        employee_name: employee.name,
        employee_email: employee.email || null,
        employee_role: employee.role || null,
        start_date: employee.start_date,
        status: 'active',
      })
      .select()
      .single()

    if (error || !onboarding) {
      setLoading(false)
      return
    }

    // Insert tasks
    const taskInserts = tasks.map((t, i) => {
      const dueDate = new Date(startDate)
      dueDate.setDate(dueDate.getDate() + t.due_days_offset)
      return {
        onboarding_id: onboarding.id,
        title: t.title,
        description: t.description || null,
        task_type: t.task_type,
        due_date: dueDate.toISOString().split('T')[0],
        position: i,
        required: t.required,
      }
    })

    await supabase.from('onboarding_tasks').insert(taskInserts)

    setCreatedToken(onboarding.token)
    setStep(3)
    setLoading(false)
  }

  const portalUrl = createdToken ? `${typeof window !== 'undefined' ? window.location.origin : ''}/onboard/${createdToken}` : ''

  const copyLink = () => {
    navigator.clipboard.writeText(portalUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-2">New Onboarding</h1>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-8">
        {['Employee Details', 'Build Checklist', 'Send Link'].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step > i + 1 ? 'bg-emerald-500 text-white' : step === i + 1 ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
              {step > i + 1 ? <CheckCircle className="w-3.5 h-3.5" /> : i + 1}
            </div>
            <span className={`text-sm ${step === i + 1 ? 'font-medium text-gray-900' : 'text-gray-400'}`}>{s}</span>
            {i < 2 && <div className="w-8 h-px bg-gray-200 mx-1" />}
          </div>
        ))}
      </div>

      {/* Step 1: Employee Details */}
      {step === 1 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employee name *</label>
            <input
              type="text"
              required
              value={employee.name}
              onChange={e => setEmployee({ ...employee, name: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              placeholder="Alex Johnson"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employee email <span className="text-gray-400 font-normal">(optional)</span></label>
            <input
              type="email"
              value={employee.email}
              onChange={e => setEmployee({ ...employee, email: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              placeholder="alex@company.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Job title / Role <span className="text-gray-400 font-normal">(optional)</span></label>
            <input
              type="text"
              value={employee.role}
              onChange={e => setEmployee({ ...employee, role: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              placeholder="Software Engineer"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start date</label>
            <input
              type="date"
              value={employee.start_date}
              onChange={e => setEmployee({ ...employee, start_date: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => employee.name.trim() && setStep(2)}
            disabled={!employee.name.trim()}
            className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-emerald-700 transition-colors disabled:opacity-40 mt-2"
          >
            Next: Build Checklist →
          </button>
        </div>
      )}

      {/* Step 2: Tasks */}
      {step === 2 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <p className="text-sm text-gray-500 mb-4">Customize the checklist for {employee.name}. We've pre-filled common tasks.</p>

          <div className="space-y-2 mb-4">
            {tasks.map((task, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg group">
                <div className="w-5 h-5 border-2 border-gray-200 rounded mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-800">{task.title}</div>
                  {task.description && <div className="text-xs text-gray-500 mt-0.5">{task.description}</div>}
                  <div className="text-xs text-gray-400 mt-1">Due: Day {task.due_days_offset}</div>
                </div>
                <button
                  onClick={() => removeTask(i)}
                  className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Add task */}
          <div className="flex gap-2">
            <input
              type="text"
              value={newTask}
              onChange={e => setNewTask(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTask()}
              placeholder="Add a task..."
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
            <button
              onClick={addTask}
              className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setStep(1)}
              className="flex-1 border border-gray-200 text-gray-700 py-2.5 rounded-lg font-semibold text-sm hover:bg-gray-50 transition-colors"
            >
              ← Back
            </button>
            <button
              onClick={handleCreate}
              disabled={loading || tasks.length === 0}
              className="flex-1 bg-emerald-600 text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-emerald-700 transition-colors disabled:opacity-40"
            >
              {loading ? 'Creating...' : 'Create Onboarding →'}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Share Link */}
      {step === 3 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
          <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-7 h-7 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Onboarding created! 🎉</h2>
          <p className="text-gray-500 text-sm mb-6">
            Send this link to <strong>{employee.name}</strong>. They can start completing tasks immediately — no login needed.
          </p>

          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <div className="text-xs text-gray-400 mb-1">Employee portal link</div>
            <div className="text-sm font-mono text-gray-700 break-all">{portalUrl}</div>
          </div>

          <button
            onClick={copyLink}
            className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-emerald-700 transition-colors mx-auto mb-4"
          >
            {copied ? <><CheckCircle className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Link</>}
          </button>

          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
            ← Back to dashboard
          </Link>
        </div>
      )}
    </div>
  )
}

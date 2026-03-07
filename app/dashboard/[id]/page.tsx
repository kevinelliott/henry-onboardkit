'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, CheckCircle, Clock, Copy, ExternalLink, User } from 'lucide-react'
import Link from 'next/link'

type Task = {
  id: string
  title: string
  description: string | null
  task_type: string
  due_date: string | null
  required: boolean
  completed: boolean
  completed_at: string | null
  position: number
}

type Onboarding = {
  id: string
  employee_name: string
  employee_role: string | null
  employee_email: string | null
  start_date: string
  status: string
  token: string
  tasks: Task[]
}

export default function OnboardingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [data, setData] = useState<Onboarding | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => { loadData() }, [id])

  const loadData = async () => {
    const { data: o } = await supabase
      .from('onboardings')
      .select('*, onboarding_tasks(*)')
      .eq('id', id)
      .single()

    if (o) {
      setData({
        ...o,
        tasks: (o.onboarding_tasks || []).sort((a: Task, b: Task) => a.position - b.position),
      })
    }
    setLoading(false)
  }

  const toggleTask = async (taskId: string, completed: boolean) => {
    await supabase.from('onboarding_tasks').update({
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    }).eq('id', taskId)
    loadData()
  }

  const copyLink = () => {
    if (!data) return
    navigator.clipboard.writeText(`${window.location.origin}/onboard/${data.token}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) return <div className="p-8 text-gray-400 text-sm">Loading...</div>
  if (!data) return <div className="p-8 text-gray-500">Onboarding not found.</div>

  const completedCount = data.tasks.filter(t => t.completed).length
  const pct = data.tasks.length > 0 ? Math.round((completedCount / data.tasks.length) * 100) : 0
  const isComplete = pct === 100 && data.tasks.length > 0

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> Dashboard
      </Link>

      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${isComplete ? 'bg-emerald-500' : 'bg-emerald-600'}`}>
              {data.employee_name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{data.employee_name}</h1>
              <div className="text-sm text-gray-500">{data.employee_role || 'New Hire'}</div>
              {data.employee_email && (
                <div className="text-xs text-gray-400 mt-0.5">{data.employee_email}</div>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={copyLink}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
            >
              {copied ? <><CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy Link</>}
            </button>
            <a
              href={`/onboard/${data.token}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Portal
            </a>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-sm mb-1.5">
            <span className="text-gray-500">{completedCount} of {data.tasks.length} tasks complete</span>
            <span className={`font-semibold ${isComplete ? 'text-emerald-600' : 'text-gray-700'}`}>{pct}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${isComplete ? 'bg-emerald-500' : 'bg-emerald-400'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          {isComplete && (
            <div className="flex items-center gap-1.5 text-emerald-600 text-sm font-medium mt-2">
              <CheckCircle className="w-4 h-4" /> Onboarding complete!
            </div>
          )}
        </div>
      </div>

      {/* Tasks */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Tasks</h2>
        <div className="space-y-2">
          {data.tasks.map(task => (
            <div
              key={task.id}
              className={`flex items-start gap-3 p-3.5 rounded-xl transition-colors ${task.completed ? 'bg-emerald-50' : 'bg-gray-50'}`}
            >
              <button
                onClick={() => toggleTask(task.id, !task.completed)}
                className={`w-5 h-5 rounded flex-shrink-0 mt-0.5 border-2 flex items-center justify-center transition-colors ${task.completed ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300 hover:border-emerald-400'}`}
              >
                {task.completed && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
              </button>
              <div className="flex-1 min-w-0">
                <div className={`text-sm font-medium ${task.completed ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                  {task.title}
                  {task.required && <span className="ml-1.5 text-xs text-red-400">Required</span>}
                </div>
                {task.description && <div className="text-xs text-gray-500 mt-0.5">{task.description}</div>}
                {task.due_date && (
                  <div className={`flex items-center gap-1 text-xs mt-1 ${task.completed ? 'text-gray-300' : 'text-gray-400'}`}>
                    <Clock className="w-3 h-3" />
                    Due: {new Date(task.due_date).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

'use client'
import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { CheckSquare, CheckCircle, Clock, Upload, PartyPopper } from 'lucide-react'

type Task = {
  id: string
  title: string
  description: string | null
  task_type: string
  due_date: string | null
  required: boolean
  completed: boolean
  position: number
}

type Onboarding = {
  id: string
  employee_name: string
  employee_role: string | null
  start_date: string
  tasks: Task[]
  org_name?: string
}

export default function EmployeePortalPage() {
  const { token } = useParams<{ token: string }>()
  const [data, setData] = useState<Onboarding | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [updating, setUpdating] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    const res = await fetch(`/api/onboard/${token}`)
    if (!res.ok) { setNotFound(true); setLoading(false); return }
    const d = await res.json()
    setData(d)
    setLoading(false)
  }, [token])

  useEffect(() => { loadData() }, [loadData])

  const toggleTask = async (taskId: string, completed: boolean) => {
    setUpdating(taskId)
    // Optimistic update
    setData(prev => prev ? {
      ...prev,
      tasks: prev.tasks.map(t => t.id === taskId ? { ...t, completed } : t)
    } : prev)

    await fetch(`/api/onboard/${token}/complete-task`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskId, completed }),
    })
    setUpdating(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-400 text-sm">Loading your onboarding...</div>
      </div>
    )
  }

  if (notFound || !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-4xl mb-4">🔍</div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Link not found</h1>
          <p className="text-gray-500 text-sm">This onboarding link may have expired or been removed.</p>
        </div>
      </div>
    )
  }

  const completedCount = data.tasks.filter(t => t.completed).length
  const total = data.tasks.length
  const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0
  const isComplete = pct === 100 && total > 0
  const requiredRemaining = data.tasks.filter(t => t.required && !t.completed).length

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-2">
          <CheckSquare className="w-5 h-5 text-emerald-600" />
          <span className="font-bold text-gray-900">OnboardKit</span>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Welcome header */}
        <div className="mb-6">
          {isComplete ? (
            <div className="bg-emerald-600 text-white rounded-2xl p-6 text-center">
              <PartyPopper className="w-10 h-10 mx-auto mb-3" />
              <h1 className="text-xl font-bold mb-1">🎉 You're all set, {data.employee_name.split(' ')[0]}!</h1>
              <p className="text-emerald-100 text-sm">You've completed your onboarding. Welcome to the team!</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h1 className="text-xl font-bold text-gray-900 mb-1">
                Welcome, {data.employee_name.split(' ')[0]}! 👋
              </h1>
              <p className="text-gray-500 text-sm mb-4">
                Here's your onboarding checklist{data.employee_role ? ` for ${data.employee_role}` : ''}. Complete each task at your own pace.
              </p>

              {/* Progress */}
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="text-gray-500">{completedCount} of {total} tasks done</span>
                <span className="font-semibold text-gray-700">{pct}%</span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              {requiredRemaining > 0 && (
                <p className="text-xs text-orange-500 mt-2">{requiredRemaining} required task{requiredRemaining !== 1 ? 's' : ''} still to go</p>
              )}
            </div>
          )}
        </div>

        {/* Tasks */}
        <div className="space-y-3">
          {data.tasks.map(task => (
            <div
              key={task.id}
              className={`bg-white rounded-xl border transition-all ${task.completed ? 'border-emerald-200 bg-emerald-50/50' : 'border-gray-100'}`}
            >
              <div className="p-4 flex items-start gap-3">
                <button
                  onClick={() => toggleTask(task.id, !task.completed)}
                  disabled={updating === task.id}
                  className={`w-6 h-6 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-all ${
                    task.completed
                      ? 'bg-emerald-500 border-emerald-500'
                      : 'border-gray-300 hover:border-emerald-400 active:scale-90'
                  } ${updating === task.id ? 'opacity-60' : ''}`}
                >
                  {task.completed && (
                    <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className={`font-medium text-sm ${task.completed ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                    {task.title}
                    {task.required && !task.completed && (
                      <span className="ml-2 text-xs font-normal bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded-full">Required</span>
                    )}
                  </div>

                  {task.description && (
                    <p className="text-xs text-gray-500 mt-1">{task.description}</p>
                  )}

                  <div className="flex items-center gap-3 mt-2">
                    {task.due_date && (
                      <div className={`flex items-center gap-1 text-xs ${task.completed ? 'text-gray-300' : 'text-gray-400'}`}>
                        <Clock className="w-3 h-3" />
                        Due {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                    )}
                    {task.task_type === 'upload' && !task.completed && (
                      <button className="flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700">
                        <Upload className="w-3 h-3" /> Upload document
                      </button>
                    )}
                  </div>
                </div>

                {task.completed && (
                  <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-8 text-xs text-gray-300">
          Powered by OnboardKit
        </div>
      </div>
    </div>
  )
}

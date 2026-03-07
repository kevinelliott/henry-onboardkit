'use client'
import { useState } from 'react'
import { CheckSquare, CheckCircle, Clock, PartyPopper } from 'lucide-react'

const demoTasks = [
  { id: '1', title: 'Complete I-9 Employment Eligibility Verification', description: 'Fill out Form I-9 with HR on your first day.', task_type: 'checkbox', due_date: '2026-03-08', required: true, completed: true, position: 0 },
  { id: '2', title: 'Set up work email and accounts', description: 'Check your inbox for invitations to Slack, Notion, and GitHub.', task_type: 'checkbox', due_date: '2026-03-08', required: true, completed: true, position: 1 },
  { id: '3', title: 'Review employee handbook', description: 'Read through the company policies and procedures document.', task_type: 'checkbox', due_date: '2026-03-11', required: true, completed: false, position: 2 },
  { id: '4', title: 'Complete benefits enrollment', description: 'Sign up for health, dental, and vision within the enrollment window.', task_type: 'checkbox', due_date: '2026-03-13', required: true, completed: false, position: 3 },
  { id: '5', title: 'Schedule 1:1 with your manager', description: 'Book a 30-minute intro meeting for the first week.', task_type: 'checkbox', due_date: '2026-03-11', required: false, completed: false, position: 4 },
  { id: '6', title: 'Complete security training', description: 'Finish the 45-minute cybersecurity training module.', task_type: 'checkbox', due_date: '2026-03-15', required: true, completed: false, position: 5 },
]

export default function DemoPortalPage() {
  const [tasks, setTasks] = useState(demoTasks)

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  const completedCount = tasks.filter(t => t.completed).length
  const total = tasks.length
  const pct = Math.round((completedCount / total) * 100)
  const isComplete = pct === 100

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-emerald-600" />
            <span className="font-bold text-gray-900">OnboardKit</span>
          </div>
          <span className="text-xs bg-orange-100 text-orange-600 font-medium px-2.5 py-1 rounded-full">Demo</span>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="mb-6">
          {isComplete ? (
            <div className="bg-emerald-600 text-white rounded-2xl p-6 text-center">
              <PartyPopper className="w-10 h-10 mx-auto mb-3" />
              <h1 className="text-xl font-bold mb-1">🎉 You're all set, Alex!</h1>
              <p className="text-emerald-100 text-sm">You've completed your onboarding. Welcome to the team!</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h1 className="text-xl font-bold text-gray-900 mb-1">Welcome, Alex! 👋</h1>
              <p className="text-gray-500 text-sm mb-4">
                Here's your onboarding checklist for Software Engineer. Complete each task at your own pace.
              </p>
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
            </div>
          )}
        </div>

        <div className="space-y-3">
          {tasks.map(task => (
            <div
              key={task.id}
              className={`bg-white rounded-xl border transition-all ${task.completed ? 'border-emerald-200 bg-emerald-50/50' : 'border-gray-100'}`}
            >
              <div className="p-4 flex items-start gap-3">
                <button
                  onClick={() => toggleTask(task.id)}
                  className={`w-6 h-6 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-all active:scale-90 ${
                    task.completed ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300 hover:border-emerald-400'
                  }`}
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
                  {task.due_date && (
                    <div className={`flex items-center gap-1 text-xs mt-2 ${task.completed ? 'text-gray-300' : 'text-gray-400'}`}>
                      <Clock className="w-3 h-3" />
                      Due {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                  )}
                </div>

                {task.completed && <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-4 text-center">
          <p className="text-xs text-blue-600 font-medium">This is an interactive demo — changes aren't saved</p>
          <a href="/signup" className="text-xs text-blue-700 font-semibold hover:underline mt-1 block">
            Create a free account →
          </a>
        </div>

        <div className="text-center mt-6 text-xs text-gray-300">
          Powered by OnboardKit
        </div>
      </div>
    </div>
  )
}

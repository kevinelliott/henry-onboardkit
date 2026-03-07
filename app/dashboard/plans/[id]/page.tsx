'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { CheckSquare, ArrowLeft, Plus, Copy, Check, Trash2, ExternalLink, GripVertical } from 'lucide-react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'

type Plan = { id: string; employee_name: string; role: string; start_date: string; status: string; portal_token: string; employee_email: string }
type Task = { id: string; title: string; description: string; due_days: number; completed: boolean; order_index: number }

export default function PlanDetail() {
  const params = useParams(); const router = useRouter()
  const [plan, setPlan] = useState<Plan|null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', description: '', due_days: 7 })
  const [addingTask, setAddingTask] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) { router.push('/login'); return }
      Promise.all([
        supabase.from('onboarding_plans').select('*').eq('id', params.id).eq('user_id', data.session.user.id).single(),
        supabase.from('onboarding_tasks').select('*').eq('plan_id', params.id).order('order_index')
      ]).then(([{ data: p }, { data: t }]) => {
        if (!p) { router.push('/dashboard'); return }
        setPlan(p); setTasks(t || []); setLoading(false)
      })
    })
  }, [params.id, router])

  const addTask = async () => {
    if (!newTask.title.trim()) return
    setAddingTask(true)
    const { data, error } = await supabase.from('onboarding_tasks').insert({
      plan_id: params.id, title: newTask.title, description: newTask.description,
      due_days: newTask.due_days, completed: false, order_index: tasks.length
    }).select().single()
    if (!error && data) { setTasks(prev => [...prev, data]); setNewTask({ title: '', description: '', due_days: 7 }); setShowAdd(false) }
    setAddingTask(false)
  }

  const deleteTask = async (id: string) => {
    await supabase.from('onboarding_tasks').delete().eq('id', id)
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/onboard/${plan?.portal_token}`)
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  const completedCount = tasks.filter(t => t.completed).length
  const pct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="text-gray-500">Loading...</div></div>
  if (!plan) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3"><CheckSquare className="w-6 h-6 text-emerald-600"/><span className="font-bold text-gray-900">OnboardKit</span></div>
          <Link href="/dashboard" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"><ArrowLeft className="w-4 h-4"/>All Plans</Link>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Plan header */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{plan.employee_name}</h1>
              <div className="text-sm text-gray-500 mt-0.5">{plan.role} · Starts {new Date(plan.start_date).toLocaleDateString()}</div>
              {plan.employee_email && <div className="text-sm text-gray-400 mt-0.5">{plan.employee_email}</div>}
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                  <span>Progress</span><span>{completedCount}/{tasks.length} tasks · {pct}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-emerald-500 h-2 rounded-full transition-all" style={{ width: `${pct}%` }}/>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <a href={`/onboard/${plan.portal_token}`} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs border border-gray-200 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">
                <ExternalLink className="w-3.5 h-3.5"/>Employee View
              </a>
              <button onClick={copyLink} className="flex items-center gap-1.5 text-xs bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg hover:bg-emerald-100 transition-colors font-medium">
                {copied ? <Check className="w-3.5 h-3.5"/> : <Copy className="w-3.5 h-3.5"/>}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          </div>
        </div>

        {/* Tasks */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">Tasks ({tasks.length})</h2>
          <button onClick={() => setShowAdd(!showAdd)} className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors flex items-center gap-1.5">
            <Plus className="w-4 h-4"/>Add Task
          </button>
        </div>

        {showAdd && (
          <div className="bg-white rounded-xl border border-emerald-200 p-6 mb-4">
            <div className="space-y-3">
              <input placeholder="Task title (e.g. Complete I-9 form)" value={newTask.title} onChange={e=>setNewTask({...newTask, title: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"/>
              <textarea placeholder="Description or instructions (optional)" value={newTask.description} onChange={e=>setNewTask({...newTask, description: e.target.value})}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none" rows={2}/>
              <div className="flex items-center gap-3">
                <label className="text-sm text-gray-600 whitespace-nowrap">Due by day:</label>
                <input type="number" min={1} max={90} value={newTask.due_days} onChange={e=>setNewTask({...newTask, due_days: parseInt(e.target.value)})}
                  className="w-20 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"/>
              </div>
              <div className="flex gap-3">
                <button onClick={addTask} disabled={!newTask.title.trim() || addingTask} className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 transition-colors">
                  {addingTask ? 'Adding...' : 'Add Task'}
                </button>
                <button onClick={() => setShowAdd(false)} className="border border-gray-200 text-gray-600 px-5 py-2.5 rounded-xl text-sm hover:bg-gray-50 transition-colors">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {tasks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <CheckSquare className="w-8 h-8 text-gray-300 mx-auto mb-3"/>
            <div className="font-medium text-gray-700 mb-1">No tasks yet</div>
            <div className="text-sm text-gray-500">Add tasks or use a template when creating the plan.</div>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task, i) => (
              <div key={task.id} className={`bg-white rounded-xl border px-5 py-4 flex items-center gap-4 group transition-colors ${task.completed ? 'border-emerald-100 bg-emerald-50/30' : 'border-gray-100'}`}>
                <GripVertical className="w-4 h-4 text-gray-200 cursor-grab flex-shrink-0"/>
                <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${task.completed ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300'}`}>
                  {task.completed && <Check className="w-3 h-3 text-white"/>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-medium ${task.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>{task.title}</div>
                  {task.description && <div className="text-xs text-gray-500 mt-0.5 truncate">{task.description}</div>}
                </div>
                <div className="text-xs text-gray-400 whitespace-nowrap">Day {task.due_days}</div>
                <button onClick={() => deleteTask(task.id)} className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all">
                  <Trash2 className="w-4 h-4"/>
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

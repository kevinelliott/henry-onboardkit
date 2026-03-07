'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { CheckSquare } from 'lucide-react'

export default function Signup() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [company, setCompany] = useState(''); const [loading, setLoading] = useState(false); const [error, setError] = useState(''); const [done, setDone] = useState(false)
  const router = useRouter()
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    const { error } = await supabase.auth.signUp({ email, password, options: { data: { company_name: company } } })
    if (error) { setError(error.message); setLoading(false) } else setDone(true)
  }
  const handleOAuth = (p: 'google'|'github') => supabase.auth.signInWithOAuth({ provider: p, options: { redirectTo: `${window.location.origin}/dashboard` } })
  if (done) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-sm"><div className="text-5xl mb-4">📧</div><h2 className="text-2xl font-bold text-gray-900 mb-2">Check your email</h2><p className="text-gray-600 text-sm">Confirmation sent to <strong>{email}</strong></p><Link href="/login" className="mt-4 inline-block text-emerald-600 text-sm font-medium hover:underline">Back to login</Link></div>
    </div>
  )
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4"><CheckSquare className="w-8 h-8 text-emerald-600" /><span className="text-2xl font-bold text-gray-900">OnboardKit</span></Link>
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-gray-500 mt-1 text-sm">Free for your first onboarding</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button onClick={() => handleOAuth('google')} className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3 text-sm text-gray-700 hover:bg-gray-50">🌐 Google</button>
            <button onClick={() => handleOAuth('github')} className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3 text-sm text-gray-700 hover:bg-gray-50">🐙 GitHub</button>
          </div>
          <div className="relative mb-6"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"/></div><div className="relative flex justify-center"><span className="bg-white px-3 text-xs text-gray-400">or email</span></div></div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>}
            <input type="text" value={company} onChange={e=>setCompany(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" placeholder="Company name" required />
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" placeholder="Work email" required />
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" placeholder="Password (8+)" minLength={8} required />
            <button type="submit" disabled={loading} className="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-emerald-700 disabled:opacity-50">{loading ? 'Creating...' : 'Create Free Account'}</button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">Have an account? <Link href="/login" className="text-emerald-600 font-medium hover:underline">Sign in</Link></p>
        </div>
      </div>
    </div>
  )
}

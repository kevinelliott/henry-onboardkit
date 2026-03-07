import Link from 'next/link'
import { CheckSquare, CheckCircle, X } from 'lucide-react'
export default function Pricing() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-gray-100 py-4"><div className="max-w-7xl mx-auto px-6 flex items-center justify-between"><Link href="/" className="flex items-center gap-2"><CheckSquare className="w-6 h-6 text-emerald-600"/><span className="font-bold text-gray-900">OnboardKit</span></Link><Link href="/login" className="text-sm text-gray-500">Log in</Link></div></nav>
      <div className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-14"><h1 className="text-4xl font-bold text-gray-900 mb-4">Simple pricing</h1><p className="text-gray-600 text-lg">One avoided bad hire pays for years of OnboardKit.</p></div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { name:'Free',price:'$0',period:'forever',active:'1 active onboarding',seats:'1 manager',reminders:false,templates:false,cta:'Start Free',cs:'border border-gray-200 text-gray-700 hover:bg-gray-50' },
            { name:'Starter',price:'$19',period:'/mo',active:'10 active onboardings',seats:'3 managers',reminders:true,templates:true,cta:'Start 14-Day Trial',cs:'bg-emerald-600 text-white hover:bg-emerald-700',badge:'Most Popular',highlight:true },
            { name:'Growth',price:'$49',period:'/mo',active:'Unlimited',seats:'Unlimited',reminders:true,templates:true,cta:'Start 14-Day Trial',cs:'bg-gray-900 text-white hover:bg-gray-800' },
          ].map(t => (
            <div key={t.name} className={`relative rounded-2xl border p-8 ${(t as {highlight?: boolean}).highlight ? 'border-emerald-400 ring-2 ring-emerald-400' : 'border-gray-200'}`}>
              {(t as {badge?: string}).badge && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full">{(t as {badge?: string}).badge}</div>}
              <div className="font-bold text-gray-900 mb-1">{t.name}</div>
              <div className="flex items-baseline gap-1 mb-5"><span className="text-4xl font-bold text-gray-900">{t.price}</span><span className="text-gray-500">{t.period}</span></div>
              <div className="space-y-2.5 mb-6 text-sm">
                {[[true,t.active],[true,t.seats],[true,'Employee self-service portal'],[t.reminders,'Auto-reminders'],[t.templates,'Role templates']].map(([inc,label],i)=>(
                  <div key={i} className="flex items-center gap-2">{inc?<CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0"/>:<X className="w-4 h-4 text-gray-300 flex-shrink-0"/>}<span className={inc?'text-gray-700':'text-gray-400'}>{String(label)}</span></div>
                ))}
              </div>
              <Link href="/signup" className={`block w-full text-center py-3 rounded-xl font-semibold text-sm transition-colors ${t.cs}`}>{t.cta}</Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

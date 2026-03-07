import Link from 'next/link'
import { Users, CheckSquare, ArrowRight, CheckCircle, Clock, FileText, Zap } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 sticky top-0 z-50 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-7 h-7 text-emerald-600" />
            <span className="text-xl font-bold text-gray-900">OnboardKit</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/pricing" className="text-sm text-gray-500 hover:text-gray-900">Pricing</Link>
            <Link href="/login" className="text-sm text-gray-500 hover:text-gray-900">Log in</Link>
            <Link href="/signup" className="bg-emerald-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors font-medium">Start Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 text-sm px-4 py-2 rounded-full mb-6 font-medium">
          <Zap className="w-4 h-4" />
          Bad onboarding costs $4,000+ per hire
        </div>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
          Onboarding That<br />
          <span className="text-emerald-600">New Hires Actually Complete</span>
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
          Build a structured onboarding plan in minutes. Send your new hire a link. Watch them complete every step — without chasing them down on Slack.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link href="/signup" className="bg-emerald-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-emerald-700 transition-colors flex items-center gap-2">
            Start Free <ArrowRight className="w-5 h-5" />
          </Link>
          <Link href="/onboard/demo" className="border border-gray-200 text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-50 transition-colors">
            See Employee Portal Demo
          </Link>
        </div>
        <p className="text-sm text-gray-400 mt-4">Free for 1 active onboarding. No credit card.</p>
      </section>

      {/* Two-sided */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Built for both sides of the hire</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-7">
              <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-5 h-5 text-emerald-700" />
              </div>
              <div className="font-bold text-gray-900 mb-1">For HR & Managers</div>
              <div className="text-sm text-gray-500 mb-5">Build once, reuse forever</div>
              <ul className="space-y-2.5">
                {[
                  'Create reusable onboarding templates by role',
                  'Add tasks with due dates, links, and file uploads',
                  'Assign to new hire — generates a unique portal link',
                  'Real-time progress dashboard',
                  'Auto-reminders when tasks are overdue',
                  'Document vault for signed policies and forms',
                ].map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-7">
              <div className="w-10 h-10 bg-emerald-200 rounded-xl flex items-center justify-center mb-4">
                <CheckSquare className="w-5 h-5 text-emerald-800" />
              </div>
              <div className="font-bold text-gray-900 mb-1">For New Employees</div>
              <div className="text-sm text-gray-600 mb-5">No login. No app download.</div>
              <ul className="space-y-2.5">
                {[
                  'Magic link — just click and start',
                  'Clear checklist of everything to complete',
                  'Upload documents directly from phone',
                  'Mark tasks done as you go',
                  'See exactly what\'s left and what\'s due',
                  'Works on any device, day one',
                ].map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">The onboarding chaos is costing you</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { emoji: '📧', title: 'Email avalanche', desc: 'New hire drowning in 20 emails from HR, IT, and their manager — no idea what order to do things' },
            { emoji: '📋', title: 'Forgotten paperwork', desc: 'I-9 still not signed. Health insurance enrollment window closed. It\'s been 3 weeks.' },
            { emoji: '🤷', title: '"Where do I start?"', desc: 'New hire sitting idle on day 3 because nobody told them about the training portal password' },
          ].map(item => (
            <div key={item.title} className="bg-red-50 rounded-xl border border-red-100 p-6">
              <div className="text-3xl mb-3">{item.emoji}</div>
              <div className="font-semibold text-gray-900 mb-2">{item.title}</div>
              <div className="text-sm text-gray-600">{item.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-gray-900 py-12">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-3 gap-8 text-center">
          <div><div className="text-4xl font-bold text-white mb-2">$4,000+</div><div className="text-gray-400 text-sm">Average cost of a bad hire due to poor onboarding</div></div>
          <div><div className="text-4xl font-bold text-emerald-400 mb-2">20%</div><div className="text-gray-400 text-sm">Of new hires leave within 45 days — usually because of onboarding</div></div>
          <div><div className="text-4xl font-bold text-white mb-2">6M+</div><div className="text-gray-400 text-sm">Small businesses in the US with 5–200 employees</div></div>
        </div>
      </section>

      {/* Template library teaser */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Start with a template. Done in 5 minutes.</h2>
          <p className="text-gray-600">Pre-built onboarding plans for common roles — just customize and send.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['Software Engineer', 'Sales Rep', 'Customer Support', 'Operations Manager', 'Barista / Retail', 'Nurse / Healthcare', 'Restaurant Staff', 'Remote Worker'].map(role => (
            <div key={role} className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm text-gray-700 font-medium text-center hover:border-emerald-300 hover:bg-emerald-50 transition-colors cursor-pointer">
              {role}
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Less than one bad hire. Every year.</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: 'Free', price: '$0', active: '1 active onboarding', seats: '1 manager', highlight: false, cta: 'Start Free', ctaStyle: 'border border-gray-200 text-gray-700 hover:bg-gray-50' },
              { name: 'Starter', price: '$19/mo', active: '10 active onboardings', seats: '3 managers', highlight: true, badge: 'Most Popular', cta: 'Start Trial', ctaStyle: 'bg-emerald-600 text-white hover:bg-emerald-700' },
              { name: 'Growth', price: '$49/mo', active: 'Unlimited', seats: 'Unlimited managers', highlight: false, cta: 'Start Trial', ctaStyle: 'bg-gray-900 text-white hover:bg-gray-800' },
            ].map(tier => (
              <div key={tier.name} className={`relative bg-white rounded-2xl border p-8 ${tier.highlight ? 'border-emerald-400 ring-2 ring-emerald-400' : 'border-gray-200'}`}>
                {tier.badge && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full">{tier.badge}</div>}
                <div className="font-bold text-gray-900 mb-1">{tier.name}</div>
                <div className="text-3xl font-bold text-gray-900 mb-5">{tier.price}</div>
                <ul className="space-y-2 text-sm text-gray-600 mb-6">
                  {[tier.active, tier.seats, 'Employee self-service portal', 'Task tracking & reminders', 'Document uploads'].map((f, i) => (
                    <li key={i} className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />{f}</li>
                  ))}
                </ul>
                <Link href="/signup" className={`block w-full text-center py-3 rounded-xl font-semibold text-sm transition-colors ${tier.ctaStyle}`}>{tier.cta}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2"><CheckSquare className="w-5 h-5 text-emerald-600" /><span className="font-bold text-gray-900">OnboardKit</span></div>
          <div className="flex gap-6 text-sm text-gray-400">
            <Link href="/pricing" className="hover:text-gray-600">Pricing</Link>
            <Link href="/login" className="hover:text-gray-600">Login</Link>
          </div>
          <div className="text-sm text-gray-400">© 2026 OnboardKit</div>
        </div>
      </footer>
    </div>
  )
}

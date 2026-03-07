import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
const inter = Inter({ subsets: ['latin'] })
export const metadata: Metadata = {
  title: 'OnboardKit — Employee Onboarding That Actually Works',
  description: 'Create onboarding plans in minutes. New hires complete tasks via a simple portal — no login required. Stop losing $4,000 per bad hire.',
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={inter.className}>{children}</body></html>
}

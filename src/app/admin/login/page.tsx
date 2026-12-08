'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Shield, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { cn } from '@/lib/utils'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const currentYear = 2025

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    // Simulate authentication
    await new Promise(resolve => setTimeout(resolve, 1500))

    // Demo credentials: admin@sankaranationals.com / admin123
    if (email === 'admin@sankaranationals.com' && password === 'admin123') {
      router.push('/admin/dashboard')
    } else {
      setError('Invalid email or password. Use admin@sankaranationals.com / admin123 for demo.')
    }
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </Link>
          <h1 className="text-3xl font-bold text-text-primary">Admin Dashboard</h1>
          <p className="mt-2 text-text-secondary">Sign in to manage Sankara Nationals</p>
        </div>

        {/* Login Card */}
        <Card padding="none" className="overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-border">
            <CardTitle className="text-lg">Welcome Back</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 p-3 rounded-lg bg-error/10 border border-error/20 text-error text-sm"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              <div className="relative">
                <label htmlFor="email" className="label">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-[38px] w-5 h-5 text-text-muted pointer-events-none" />
                  <input
                    id="email"
                    type="email"
                    placeholder="admin@sankaranationals.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="input pl-10"
                  />
                </div>
              </div>

              <div className="relative">
                <label htmlFor="password" className="label">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-[38px] w-5 h-5 text-text-muted pointer-events-none" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="input pl-10"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-[38px] text-text-muted hover:text-text-primary transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-border bg-background-tertiary text-secondary focus:ring-secondary" />
                  <span className="text-sm text-text-secondary">Remember me</span>
                </label>
                <Link href="/admin/forgot-password" className="text-sm text-secondary hover:underline">
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
                Sign In
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-background text-text-muted">Demo Credentials</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-background-tertiary/50 border border-border text-sm space-y-1">
              <p className="font-medium text-text-primary">Demo Access:</p>
              <p className="text-text-secondary font-mono text-xs">admin@sankaranationals.com</p>
              <p className="text-text-secondary font-mono text-xs">admin123</p>
            </div>

            <div className="text-center">
              <p className="text-sm text-text-secondary">
                Back to <Link href="/" className="text-secondary hover:underline font-medium">Public Website</Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="mt-8 text-center text-xs text-text-muted">
          © {currentYear} Sankara Nationals Football Club. All rights reserved.
        </p>
      </motion.div>
    </div>
  )
}
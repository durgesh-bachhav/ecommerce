'use client'

import { verifyEmail } from '@/lib/auth-client'
import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token')
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!token) {
      setStatus('error')
      setMessage('Invalid verification link.')
      return
    }

    verifyEmail({ query: { token } }).then(() => {
      setStatus('success')
      setMessage('Email verified successfully! You can now log in.')
    }).catch(() => {
      setStatus('error')
      setMessage('This verification link is invalid or has expired.')
    })
  }, [token, router])

  return (
    <div className="space-y-6 text-center">
      {status === 'verifying' && (
        <>
          <h1 className="text-2xl font-bold">Verifying your email...</h1>
          <p className="text-muted-foreground text-sm">Please wait a moment.</p>
        </>
      )}

      {status === 'success' && (
        <>
          <h1 className="text-2xl font-bold text-green-600">Email verified!</h1>
          <p className="text-muted-foreground text-sm">{message}</p>
          <Link href="/login" className="text-sm text-primary hover:underline">
            Go to login
          </Link>
        </>
      )}

      {status === 'error' && (
        <>
          <h1 className="text-2xl font-bold text-destructive">Verification failed</h1>
          <p className="text-muted-foreground text-sm">{message}</p>
          <Link href="/" className="text-sm text-primary hover:underline">
            Back to home
          </Link>
        </>
      )}
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailContent />
    </Suspense>
  )
}

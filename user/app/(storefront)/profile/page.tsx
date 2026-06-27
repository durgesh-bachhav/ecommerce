'use client'

import { useSession } from '@/lib/auth-client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useEffect, useState } from 'react'
import api from '@/lib/api'

const profileSchema = z.object({
  firstName: z.string().max(50).optional(),
  lastName: z.string().max(50).optional(),
  mobile: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Enter a valid mobile number with country code').optional().or(z.literal('')),
})

type ProfileFormData = z.infer<typeof profileSchema>

interface Session {
  id: string
  browser?: string
  os?: string
  device?: string
  ip?: string
  lastActivity?: string
  isCurrent?: boolean
}

interface Address {
  _id: string
  type: string
  fullName: string
  mobile: string
  addressLine1: string
  city: string
  state: string
  postalCode: string
  isDefault: boolean
}

export default function ProfilePage() {
  const { data: session, isPending, refetch } = useSession()
  const [activeTab, setActiveTab] = useState<'profile' | 'addresses' | 'sessions'>('profile')
  const [sessions, setSessions] = useState<Session[]>([])
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loadingSessions, setLoadingSessions] = useState(false)
  const [loadingAddresses, setLoadingAddresses] = useState(false)

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  })

  useEffect(() => {
    if (session?.user) {
      reset({
        firstName: (session.user as any).firstName || '',
        lastName: (session.user as any).lastName || '',
        mobile: (session.user as any).mobile || '',
      })
    }
  }, [session, reset])

  if (isPending) return <div className="p-8 text-center">Loading...</div>
  if (!session) return <div className="p-8 text-center">Please log in to view your profile.</div>

  const user = session.user

  const onProfileSubmit = async (data: ProfileFormData) => {
    try {
      await api.put('/profile', data)
      toast.success('Profile updated successfully')
      refetch()
    } catch {
      toast.error('Failed to update profile')
    }
  }

  const loadSessions = async () => {
    setLoadingSessions(true)
    try {
      const response = await api.get('/sessions')
      setSessions(response.data.data || [])
    } catch {
      toast.error('Failed to load sessions')
    } finally {
      setLoadingSessions(false)
    }
  }

  const revokeSession = async (sessionId: string) => {
    try {
      await api.post(`/sessions/${sessionId}/revoke`)
      toast.success('Session revoked')
      loadSessions()
    } catch {
      toast.error('Failed to revoke session')
    }
  }

  const revokeOthers = async () => {
    try {
      await api.post('/sessions/revoke-others')
      toast.success('Other sessions revoked')
      loadSessions()
    } catch {
      toast.error('Failed to revoke other sessions')
    }
  }

  const loadAddresses = async () => {
    setLoadingAddresses(true)
    try {
      const response = await api.get('/addresses')
      setAddresses(response.data.data || [])
    } catch {
      toast.error('Failed to load addresses')
    } finally {
      setLoadingAddresses(false)
    }
  }

  const deleteAddress = async (id: string) => {
    try {
      await api.delete(`/addresses/${id}`)
      toast.success('Address deleted')
      loadAddresses()
    } catch {
      toast.error('Failed to delete address')
    }
  }

  const setDefaultAddress = async (id: string) => {
    try {
      await api.put(`/addresses/${id}/default`)
      toast.success('Default address updated')
      loadAddresses()
    } catch {
      toast.error('Failed to set default address')
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Profile</h1>

      <div className="flex gap-4 mb-6 border-b pb-2">
        {(['profile', 'addresses', 'sessions'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab)
              if (tab === 'sessions') loadSessions()
              if (tab === 'addresses') loadAddresses()
            }}
            className={`px-4 py-2 text-sm font-medium rounded-t ${
              activeTab === tab ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">Email</label>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>

          <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-4 max-w-md">
            <div className="space-y-2">
              <label htmlFor="firstName" className="text-sm font-medium">First Name</label>
              <input
                id="firstName"
                {...register('firstName')}
                className="w-full rounded-md border px-3 py-2 text-sm"
              />
              {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="lastName" className="text-sm font-medium">Last Name</label>
              <input
                id="lastName"
                {...register('lastName')}
                className="w-full rounded-md border px-3 py-2 text-sm"
              />
              {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="mobile" className="text-sm font-medium">Mobile</label>
              <input
                id="mobile"
                {...register('mobile')}
                className="w-full rounded-md border px-3 py-2 text-sm"
                placeholder="+1234567890"
              />
              {errors.mobile && <p className="text-xs text-destructive">{errors.mobile.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'sessions' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Active Sessions</h2>
            {sessions.length > 1 && (
              <button
                onClick={revokeOthers}
                className="text-sm text-destructive hover:underline"
              >
                Log out other devices
              </button>
            )}
          </div>

          {loadingSessions ? (
            <p className="text-sm text-muted-foreground">Loading sessions...</p>
          ) : sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active sessions found.</p>
          ) : (
            <div className="space-y-3">
              {sessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-md border p-4">
                  <div>
                    <p className="text-sm font-medium">
                      {s.device || s.browser || 'Unknown device'}
                      {s.isCurrent && <span className="ml-2 text-xs text-green-600">(Current)</span>}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {[s.browser, s.os, s.ip].filter(Boolean).join(' · ')}
                    </p>
                    {s.lastActivity && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Last active: {new Date(s.lastActivity).toLocaleString()}
                      </p>
                    )}
                  </div>
                  {!s.isCurrent && (
                    <button
                      onClick={() => revokeSession(s.id)}
                      className="text-xs text-destructive hover:underline"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'addresses' && (
        <div className="space-y-4">
          {loadingAddresses ? (
            <p className="text-sm text-muted-foreground">Loading addresses...</p>
          ) : addresses.length === 0 ? (
            <p className="text-sm text-muted-foreground">No addresses saved yet.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {addresses.map((addr) => (
                <div key={addr._id} className="rounded-md border p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium">{addr.fullName}</p>
                      <p className="text-xs text-muted-foreground">{addr.addressLine1}</p>
                      <p className="text-xs text-muted-foreground">
                        {addr.city}, {addr.state} {addr.postalCode}
                      </p>
                      <p className="text-xs text-muted-foreground">{addr.mobile}</p>
                    </div>
                    <span className="text-xs capitalize px-2 py-1 rounded bg-accent">{addr.type}</span>
                  </div>
                  <div className="flex gap-2 mt-3">
                    {!addr.isDefault && (
                      <button
                        onClick={() => setDefaultAddress(addr._id)}
                        className="text-xs text-primary hover:underline"
                      >
                        Set as default
                      </button>
                    )}
                    {addr.isDefault && <span className="text-xs text-green-600">Default</span>}
                    <button
                      onClick={() => deleteAddress(addr._id)}
                      className="text-xs text-destructive hover:underline ml-auto"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

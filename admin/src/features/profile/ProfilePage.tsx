import { useSession } from '@/lib/auth-client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useEffect } from 'react'
import api from '@/lib/api'

const schema = z.object({
  firstName: z.string().max(50).optional(),
  lastName: z.string().max(50).optional(),
  mobile: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Enter a valid mobile number').optional().or(z.literal('')),
})

type FormData = z.infer<typeof schema>

export default function ProfilePage() {
  const { data: session, isPending, refetch } = useSession()

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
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

  if (isPending) return <p className="text-sm text-muted-foreground">Loading...</p>

  const onSubmit = async (data: FormData) => {
    try {
      await api.put('/profile', data)
      toast.success('Profile updated')
      refetch()
    } catch {
      toast.error('Failed to update profile')
    }
  }

  return (
    <div className="max-w-md space-y-6">
      <h1 className="text-2xl font-bold">My Profile</h1>

      <div className="space-y-2">
        <label className="text-sm font-medium">Email</label>
        <p className="text-sm text-muted-foreground">{session?.user?.email}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="firstName" className="text-sm font-medium">First Name</label>
          <input id="firstName" {...register('firstName')} className="w-full rounded-md border px-3 py-2 text-sm" />
          {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
        </div>
        <div className="space-y-2">
          <label htmlFor="lastName" className="text-sm font-medium">Last Name</label>
          <input id="lastName" {...register('lastName')} className="w-full rounded-md border px-3 py-2 text-sm" />
          {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
        </div>
        <div className="space-y-2">
          <label htmlFor="mobile" className="text-sm font-medium">Mobile</label>
          <input id="mobile" {...register('mobile')} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="+1234567890" />
          {errors.mobile && <p className="text-xs text-destructive">{errors.mobile.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          {isSubmitting ? 'Saving...' : 'Save'}
        </button>
      </form>
    </div>
  )
}

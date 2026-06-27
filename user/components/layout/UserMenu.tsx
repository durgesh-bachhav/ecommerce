'use client'

import { useSession, signOut } from '@/lib/auth-client'
import Link from 'next/link'
import { useState } from 'react'

export default function UserMenu() {
  const { data: session, isPending } = useSession()
  const [open, setOpen] = useState(false)

  if (isPending) {
    return <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
  }

  if (!session) {
    return (
      <Link
        href="/login"
        className="text-sm font-medium text-foreground hover:text-primary"
      >
        Login
      </Link>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary"
      >
        <span className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
          {(session.user as any).firstName?.[0] || session.user.email[0].toUpperCase()}
        </span>
        <span className="hidden sm:inline">{(session.user as any).firstName || session.user.email}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-48 rounded-md border bg-background shadow-lg">
            <div className="p-3 border-b">
              <p className="text-sm font-medium truncate">{session.user.email}</p>
            </div>
            <div className="py-1">
              <Link
                href="/profile"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm hover:bg-accent"
              >
                Profile
              </Link>
              <Link
                href="/orders"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm hover:bg-accent"
              >
                Orders
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm hover:bg-accent"
              >
                Wishlist
              </Link>
            </div>
            <div className="border-t py-1">
              <button
                onClick={() => {
                  signOut()
                  setOpen(false)
                }}
                className="block w-full text-left px-4 py-2 text-sm text-destructive hover:bg-accent"
              >
                Log out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

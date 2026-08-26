'use client'

import Link from 'next/link'
import { useSession, signOut } from '@/lib/auth-client'
import { useCartStore } from '@/store/cart.store'
import { ShoppingCart, Heart, User, LogOut, Menu, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useRouter } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import api from '@/lib/api'
import CartService from '@/services/cart.service'

export default function Header() {
  const { data: session } = useSession()
  const guestItems = useCartStore((s) => s.items)
  const guestCartCount = useCartStore((s) => s.totalItems())
  const guestClear = useCartStore((s) => s.clearCart)
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dbCartCount, setDbCartCount] = useState(0)
  const prevSession = useRef(session)

  // Merge guest cart to DB on login
  useEffect(() => {
    if (session && !prevSession.current && guestItems.length > 0) {
      CartService.merge(guestItems).then(() => {
        guestClear()
        fetchDbCartCount()
      }).catch(() => {})
    }
    prevSession.current = session
  }, [session, guestItems, guestClear])

  const fetchDbCartCount = () => {
    api.get('/cart').then((res) => {
      const items = res.data?.data?.items || []
      setDbCartCount(items.reduce((sum: number, i: any) => sum + i.quantity, 0))
    }).catch(() => {})
  }

  useEffect(() => {
    if (session) fetchDbCartCount()
    else setDbCartCount(0)
  }, [session])

  const cartCount = session ? dbCartCount : guestCartCount

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold">
            Store
          </Link>
          <nav className="hidden md:flex items-center gap-4">
            <Link href="/products" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Products
            </Link>
            <Link href="/products?sort=newest" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              New Arrivals
            </Link>
          </nav>
        </div>

        <form onSubmit={handleSearch} className="hidden md:flex items-center gap-2 flex-1 max-w-sm mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="pl-9"
            />
          </div>
        </form>

        <div className="flex items-center gap-3">
          {session ? (
            <>
              <Link href="/wishlist">
                <Button variant="ghost" size="icon" className="relative">
                  <Heart className="size-5" />
                </Button>
              </Link>
              <Link href="/cart">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingCart className="size-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full size-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </Link>
              <Link href="/orders">
                <Button variant="ghost" size="icon">
                  <User className="size-5" />
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/cart">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingCart className="size-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full size-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="default" size="sm">Sign In</Button>
              </Link>
            </>
          )}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            <Menu className="size-5" />
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t p-4 space-y-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search..." />
            <Button type="submit" variant="outline" size="icon"><Search className="size-4" /></Button>
          </form>
          <Link href="/products" className="block text-sm py-1" onClick={() => setMobileOpen(false)}>Products</Link>
          <Link href="/products?sort=newest" className="block text-sm py-1" onClick={() => setMobileOpen(false)}>New Arrivals</Link>
          {session && (
            <>
              <Link href="/orders" className="block text-sm py-1" onClick={() => setMobileOpen(false)}>My Orders</Link>
              <Link href="/wishlist" className="block text-sm py-1" onClick={() => setMobileOpen(false)}>Wishlist</Link>
            </>
          )}
        </div>
      )}
    </header>
  )
}

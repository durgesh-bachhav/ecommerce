import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useSession, signOut } from '@/lib/auth-client'
import { useMemo, useState } from 'react'

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: '📊' },
  { label: 'Products', path: '/products', icon: '📦' },
  { label: 'Orders', path: '/orders', icon: '🛒' },
  { label: 'Inventory', path: '/inventory', icon: '📋' },
  { label: 'Categories', path: '/categories', icon: '📁' },
  { label: 'Brands', path: '/brands', icon: '🏷️' },
  { label: 'Customers', path: '/customers', icon: '👥' },
  { label: 'Roles', path: '/roles', icon: '🔐' },
  { label: 'Admin Users', path: '/admin-users', icon: '👤' },
  { label: 'Coupons', path: '/coupons', icon: '🎫' },
  { label: 'Analytics', path: '/analytics', icon: '📈' },
  { label: 'Settings', path: '/settings', icon: '⚙️' },
]

const roleNavMap: Record<string, string[]> = {
  superAdmin: navItems.map((i) => i.path),
  admin: [
    '/dashboard', '/products', '/orders',
    '/categories', '/brands', '/customers', '/coupons',
  ],
  warehouseStaff: ['/dashboard', '/inventory', '/orders'],
  support: ['/dashboard', '/orders', '/customers'],
}

export default function AdminLayout() {
  const { data: session } = useSession()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const visibleNavItems = useMemo(
    () => navItems.filter((i) => roleNavMap[session?.user?.role as string]?.includes(i.path) ?? false),
    [session?.user?.role]
  )

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className={`${sidebarOpen ? 'w-56' : 'w-0'} transition-all duration-200 border-r bg-background overflow-y-auto`}>
        <div className="p-4 border-b">
          <h2 className="text-lg font-bold">Admin Panel</h2>
        </div>
        <nav className="p-2 space-y-1">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm ${
                  isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 border-b flex items-center justify-between px-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-sm hover:bg-accent px-2 py-1 rounded"
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {(session?.user as any)?.firstName || session?.user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-destructive hover:underline"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

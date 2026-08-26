import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useSession, signOut } from '@/lib/auth-client'
import { useMemo } from 'react'
import {
  LayoutDashboard, Package, ShoppingCart, ClipboardList, FolderTree, Tag,
  Users, Shield, UserCog, Ticket, BarChart3, Image, Settings, LogOut, Heart,
} from 'lucide-react'

import {
  SidebarProvider, Sidebar, SidebarHeader, SidebarContent,
  SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuItem,
  SidebarMenuButton, SidebarTrigger, SidebarInset, SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Products', path: '/products', icon: Package },
  { label: 'Orders', path: '/orders', icon: ShoppingCart },
  { label: 'Inventory', path: '/inventory', icon: ClipboardList },
  { label: 'Categories', path: '/categories', icon: FolderTree },
  { label: 'Brands', path: '/brands', icon: Tag },
  { label: 'Customers', path: '/customers', icon: Users },
  { label: 'Roles', path: '/roles', icon: Shield },
  { label: 'Admin Users', path: '/admin-users', icon: UserCog },
  { label: 'Coupons', path: '/coupons', icon: Ticket },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Media', path: '/media', icon: Image },
  { label: 'Wishlist', path: '/wishlist', icon: Heart },
  { label: 'Settings', path: '/settings', icon: Settings },
]

const roleNavMap: Record<string, string[]> = {
  superAdmin: navItems.map((i) => i.path),
  admin: [
    '/dashboard', '/products', '/orders', '/inventory',
    '/categories', '/brands', '/customers', '/coupons', '/wishlist',
  ],
  warehouseStaff: ['/dashboard', '/inventory', '/orders'],
  support: ['/dashboard', '/orders', '/customers', '/wishlist'],
}

export default function AdminLayout() {
  const { data: session } = useSession()
  const navigate = useNavigate()
  const location = useLocation()

  const visibleNavItems = useMemo(
    () => navItems.filter((i) => roleNavMap[session?.user?.role as string]?.includes(i.path) ?? false),
    [session?.user?.role]
  )

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <h2 className="text-lg font-bold px-2 truncate group-data-[collapsible=icon]:hidden">Admin</h2>
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleNavItems.map((item) => (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname === item.path || location.pathname.startsWith(item.path + '/')}
                    >
                      <NavLink to={item.path}>
                        <item.icon />
                        <span>{item.label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t">
          <div className="flex items-center gap-2 px-2 py-2 group-data-[collapsible=icon]:justify-center">
            <span className="text-sm text-muted-foreground truncate flex-1 group-data-[collapsible=icon]:hidden">
              {(session?.user as any)?.firstName || session?.user?.email}
            </span>
            <Button variant="ghost" size="icon-xs" onClick={handleLogout}>
              <LogOut className="size-3.5" />
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="h-14 border-b flex items-center gap-2 px-4">
          <SidebarTrigger />
          <span className="text-sm text-muted-foreground ml-auto group-data-[collapsible=icon]:hidden">
            {(session?.user as any)?.firstName || session?.user?.email}
          </span>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

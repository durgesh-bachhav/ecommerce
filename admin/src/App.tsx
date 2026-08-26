import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import AdminLayout from '@/components/layouts/AdminLayout'
import ProtectedLayout from '@/components/layouts/ProtectedLayout'
import RequireRole from '@/components/RequireRole'
import LoginPage from '@/features/auth/LoginPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import RolesPage from '@/features/roles/RolesPage'
import AdminUsersPage from '@/features/admin-users/AdminUsersPage'
import CustomersPage from '@/features/customers/CustomersPage'
import ProfilePage from '@/features/profile/ProfilePage'
import CategoriesPage from '@/features/categories/CategoriesPage'
import BrandsPage from '@/features/brands/BrandsPage'
import ProductsPage from '@/features/products/ProductsPage'
import ProductFormPage from '@/features/products/ProductFormPage'
import OrdersPage from '@/features/orders/OrdersPage'
import OrderDetailPage from '@/features/orders/OrderDetailPage'
import InventoryPage from '@/features/inventory/InventoryPage'
import WishlistPage from '@/features/wishlist/WishlistPage'

function App() {
  return (
    <BrowserRouter>
      <Toaster richColors position="top-right" />
      <TooltipProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedLayout />}>
          <Route element={<AdminLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/roles" element={<RequireRole role="superAdmin"><RolesPage /></RequireRole>} />
            <Route path="/admin-users" element={<RequireRole role="superAdmin"><AdminUsersPage /></RequireRole>} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/new" element={<ProductFormPage />} />
            <Route path="/products/:slug/edit" element={<ProductFormPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/brands" element={<BrandsPage />} />
            <Route path="/media" element={<div className="text-sm text-muted-foreground">Media Management — Coming in Phase 2b</div>} />
            <Route path="/coupons" element={<div className="text-sm text-muted-foreground">Coupons — Coming in Phase 4</div>} />
            <Route path="/analytics" element={<div className="text-sm text-muted-foreground">Analytics — Coming in Phase 5</div>} />
            <Route path="/settings" element={<div className="text-sm text-muted-foreground">Settings — Coming in Phase 6</div>} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>
        <Route path="/unauthorized" element={<div className="flex min-h-screen items-center justify-center"><p className="text-lg font-medium">Unauthorized</p></div>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      </TooltipProvider>
    </BrowserRouter>
  )
}

export default App

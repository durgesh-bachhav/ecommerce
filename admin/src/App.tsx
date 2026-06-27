import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import AdminLayout from '@/components/layouts/AdminLayout'
import ProtectedLayout from '@/components/layouts/ProtectedLayout'
import RequireRole from '@/components/RequireRole'
import LoginPage from '@/features/auth/LoginPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import RolesPage from '@/features/roles/RolesPage'
import AdminUsersPage from '@/features/admin-users/AdminUsersPage'
import CustomersPage from '@/features/customers/CustomersPage'
import ProfilePage from '@/features/profile/ProfilePage'

function App() {
  return (
    <BrowserRouter>
      <Toaster richColors position="top-right" />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedLayout />}>
          <Route element={<AdminLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/roles" element={<RequireRole role="superAdmin"><RolesPage /></RequireRole>} />
            <Route path="/admin-users" element={<RequireRole role="superAdmin"><AdminUsersPage /></RequireRole>} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/products" element={<div className="text-sm text-muted-foreground">Products — Coming in Phase 2</div>} />
            <Route path="/orders" element={<div className="text-sm text-muted-foreground">Orders — Coming in Phase 3</div>} />
            <Route path="/categories" element={<div className="text-sm text-muted-foreground">Categories — Coming in Phase 2</div>} />
            <Route path="/brands" element={<div className="text-sm text-muted-foreground">Brands — Coming in Phase 2</div>} />
            <Route path="/coupons" element={<div className="text-sm text-muted-foreground">Coupons — Coming in Phase 4</div>} />
            <Route path="/analytics" element={<div className="text-sm text-muted-foreground">Analytics — Coming in Phase 5</div>} />
            <Route path="/settings" element={<div className="text-sm text-muted-foreground">Settings — Coming in Phase 6</div>} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>
        <Route path="/unauthorized" element={<div className="flex min-h-screen items-center justify-center"><p className="text-lg font-medium">Unauthorized</p></div>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

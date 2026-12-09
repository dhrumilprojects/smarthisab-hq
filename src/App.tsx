import { Navigate, Route, Routes } from 'react-router'
import { useAuth } from './auth/auth'
import AppLayout from './components/layout/AppLayout'
import ActivityPage from './features/activity/ActivityPage'
import AnnouncementsPage from './features/announcements/AnnouncementsPage'
import DashboardPage from './features/dashboard/DashboardPage'
import LoginPage from './features/login/LoginPage'
import PushPage from './features/push/PushPage'
import UsersPage from './features/users/UsersPage'

export default function App() {
  const user = useAuth()

  if (user === undefined) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
      </main>
    )
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/activity" element={<ActivityPage />} />
        <Route path="/push" element={<PushPage />} />
        <Route path="/whats-new" element={<AnnouncementsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

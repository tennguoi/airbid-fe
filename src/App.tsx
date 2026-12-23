import { Route, Routes } from 'react-router-dom'
import { RootLayout } from './layouts/RootLayout'
import { HomePage } from './pages/home/HomePage'
import { HowItWorksPage } from './pages/how-it-works/HowItWorksPage'
import { ForAdvertisersPage } from './pages/for-advertisers/ForAdvertisersPage'
import { ForStationsPage } from './pages/for-stations/ForStationsPage'
import { AuctionsPage } from './pages/auctions/AuctionsPage'
import { AuctionDetailPage } from './pages/auctions/AuctionDetailPage'
import { NotFoundPage } from './pages/not-found/NotFoundPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { AuthCallbackPage } from './pages/auth/AuthCallbackPage'
import { AccountPage } from './pages/account/AccountPage'
import { ProtectedRoute } from './auth/ProtectedRoute'

function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="how-it-works" element={<HowItWorksPage />} />
        <Route path="for-advertisers" element={<ForAdvertisersPage />} />
        <Route path="for-stations" element={<ForStationsPage />} />
        <Route path="auctions" element={<AuctionsPage />} />
        <Route path="auctions/:id" element={<AuctionDetailPage />} />

        {/* Auth */}
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="verify-email" element={<VerifyEmailPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="auth/callback" element={<AuthCallbackPage />} />

        {/* Cần đăng nhập */}
        <Route
          path="account"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App

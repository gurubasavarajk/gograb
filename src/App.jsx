import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/context/AuthContext'
import { LanguageProvider } from '@/context/LanguageContext'
import { CompareProvider } from '@/context/CompareContext'
import CompareDrawer from '@/components/comparison/CompareDrawer'
import { ProtectedRoute, GuestRoute } from '@/components/auth/ProtectedRoute'
import { ROUTES } from '@/constants/routes'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import MobileTabBar from '@/components/layout/MobileTabBar'
import VendorLayout from '@/components/layout/VendorLayout'
import SplashScreen from '@/components/common/SplashScreen'

// ── Lazy-loaded pages ──────────────────────────────────────────
const RoleSelection   = lazy(() => import('@/pages/common/RoleSelection'))
const AccessDenied    = lazy(() => import('@/pages/common/AccessDenied'))
const Home            = lazy(() => import('@/pages/Home'))
const LocalShops      = lazy(() => import('@/pages/customer/LocalShops'))

// Customer auth
const CustomerLogin   = lazy(() => import('@/pages/customer/Login'))
const CustomerSignup  = lazy(() => import('@/pages/customer/Signup'))

// Vendor auth
const VendorLogin     = lazy(() => import('@/pages/vendor/Login'))
const VendorSignup    = lazy(() => import('@/pages/vendor/Signup'))
const VendorOnboarding = lazy(() => import('@/pages/vendor/Onboarding'))

// Universal auth recovery
const ForgotPassword  = lazy(() => import('@/pages/auth/ForgotPassword'))
const ResetPassword   = lazy(() => import('@/pages/auth/ResetPassword'))

// Admin trust & safety
const AdminVerifications = lazy(() => import('@/pages/admin/Verifications'))

// Customer pages (lazy — loaded on demand)
const ProductDetail   = lazy(() => import('@/pages/customer/ProductDetail'))
const Cart            = lazy(() => import('@/pages/customer/Cart'))
const Wishlist        = lazy(() => import('@/pages/customer/Wishlist'))
const Checkout        = lazy(() => import('@/pages/customer/Checkout'))
const OrderHistory    = lazy(() => import('@/pages/customer/OrderHistory'))
const OrderTracking   = lazy(() => import('@/pages/customer/OrderTracking'))
const SavedAddresses  = lazy(() => import('@/pages/customer/SavedAddresses'))
const CustomerDash    = lazy(() => import('@/pages/customer/Dashboard'))

// Vendor pages
const VendorDashboard   = lazy(() => import('@/pages/vendor/Dashboard'))
const StorefrontEditor  = lazy(() => import('@/pages/vendor/StorefrontEditor'))
const VendorProducts    = lazy(() => import('@/pages/vendor/Products'))
const AddProduct        = lazy(() => import('@/pages/vendor/AddProduct'))
const EditProduct       = lazy(() => import('@/pages/vendor/EditProduct'))
const VendorInventory   = lazy(() => import('@/pages/vendor/Inventory'))
const VendorOrders      = lazy(() => import('@/pages/vendor/Orders'))
const VendorAnalytics   = lazy(() => import('@/pages/vendor/VendorAnalytics'))
const VendorInquiries   = lazy(() => import('@/pages/vendor/Inquiries'))
const ShopStorefront    = lazy(() => import('@/pages/customer/ShopStorefront'))
const DesignPreview     = lazy(() => import('@/pages/common/DesignPreview'))

// ── Page Loader ───────────────────────────────────────────────
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-sm">Loading…</p>
      </div>
    </div>
  )
}

// ── Layout wrappers ───────────────────────────────────────────
function PublicLayout({ children }) {
  return (
    <>
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="pb-16 md:pb-0">{children}</main>
      <Footer />
      <MobileTabBar />
    </>
  )
}

function AuthLayout({ children }) {
  // No navbar/footer for auth pages
  return <main className="min-h-screen">{children}</main>
}

export default function App() {
  return (
    <BrowserRouter>
      {/* ── Go Grab Session Intro Splash ── */}
      <SplashScreen />

      <AuthProvider>
        <LanguageProvider>
          <CompareProvider>
            <Suspense fallback={<PageLoader />}>
              <Routes>

            {/* ── Entry & Role Selection ── */}
            <Route path={ROUTES.HOME} element={<RoleSelection />} />

            {/* ── Customer Public Routes ── */}
            <Route path={ROUTES.CUSTOMER_HOME} element={
              <PublicLayout><Home /></PublicLayout>
            } />
            <Route path={ROUTES.LOCAL_SHOPS} element={
              <PublicLayout><LocalShops /></PublicLayout>
            } />
            <Route path={ROUTES.PRODUCT_DETAIL} element={
              <PublicLayout><ProductDetail /></PublicLayout>
            } />
            <Route path={ROUTES.SHOP_STOREFRONT} element={
              <PublicLayout><ShopStorefront /></PublicLayout>
            } />
            <Route path={ROUTES.CART} element={
              <PublicLayout><Cart /></PublicLayout>
            } />

            {/* ── Access Denied Screen ── */}
            <Route path={ROUTES.ACCESS_DENIED} element={<AccessDenied />} />

            {/* ── Design System Showcase & Preview ── */}
            <Route path={ROUTES.DESIGN_PREVIEW} element={<DesignPreview />} />

            {/* ── Customer Auth (Guest-only) ── */}
            <Route path={ROUTES.CUSTOMER_LOGIN} element={
              <AuthLayout><GuestRoute><CustomerLogin /></GuestRoute></AuthLayout>
            } />
            <Route path={ROUTES.CUSTOMER_SIGNUP} element={
              <AuthLayout><GuestRoute><CustomerSignup /></GuestRoute></AuthLayout>
            } />
            <Route path={ROUTES.CUSTOMER_FORGOT} element={
              <AuthLayout><GuestRoute><ForgotPassword /></GuestRoute></AuthLayout>
            } />
            <Route path={ROUTES.CUSTOMER_RESET} element={
              <AuthLayout><ResetPassword /></AuthLayout>
            } />

            {/* ── Vendor Auth (Guest-only) ── */}
            <Route path={ROUTES.VENDOR_LOGIN} element={
              <AuthLayout><GuestRoute><VendorLogin /></GuestRoute></AuthLayout>
            } />
            <Route path={ROUTES.VENDOR_SIGNUP} element={
              <AuthLayout><GuestRoute><VendorSignup /></GuestRoute></AuthLayout>
            } />
            <Route path={ROUTES.VENDOR_FORGOT} element={
              <AuthLayout><GuestRoute><ForgotPassword /></GuestRoute></AuthLayout>
            } />
            <Route path={ROUTES.VENDOR_RESET} element={
              <AuthLayout><ResetPassword /></AuthLayout>
            } />

            {/* ── Admin Trust & Safety ── */}
            <Route path={ROUTES.ADMIN_VERIFICATIONS} element={
              <PublicLayout><AdminVerifications /></PublicLayout>
            } />

            {/* ── Customer Protected Routes ── */}
            <Route path={ROUTES.CUSTOMER_DASHBOARD} element={
              <ProtectedRoute requiredRole="customer">
                <PublicLayout><CustomerDash /></PublicLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.WISHLIST} element={
              <ProtectedRoute requiredRole="customer">
                <PublicLayout><Wishlist /></PublicLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.CHECKOUT} element={
              <ProtectedRoute requiredRole="customer">
                <PublicLayout><Checkout /></PublicLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.ORDER_HISTORY} element={
              <ProtectedRoute requiredRole="customer">
                <PublicLayout><OrderHistory /></PublicLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.ORDER_TRACKING} element={
              <ProtectedRoute requiredRole="customer">
                <PublicLayout><OrderTracking /></PublicLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.SAVED_ADDRESSES} element={
              <ProtectedRoute requiredRole="customer">
                <PublicLayout><SavedAddresses /></PublicLayout>
              </ProtectedRoute>
            } />

            {/* ── Vendor Protected Routes ── */}
            <Route path={ROUTES.VENDOR_ONBOARDING} element={
              <ProtectedRoute requiredRole="vendor">
                <VendorOnboarding />
              </ProtectedRoute>
            } />
            <Route path={ROUTES.VENDOR_DASHBOARD} element={
              <ProtectedRoute requiredRole="vendor">
                <VendorLayout><VendorDashboard /></VendorLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.VENDOR_STOREFRONT} element={
              <ProtectedRoute requiredRole="vendor">
                <VendorLayout><StorefrontEditor /></VendorLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.VENDOR_PRODUCTS} element={
              <ProtectedRoute requiredRole="vendor">
                <VendorLayout><VendorProducts /></VendorLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.VENDOR_ADD_PRODUCT} element={
              <ProtectedRoute requiredRole="vendor">
                <VendorLayout><AddProduct /></VendorLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.VENDOR_EDIT_PRODUCT} element={
              <ProtectedRoute requiredRole="vendor">
                <VendorLayout><EditProduct /></VendorLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.VENDOR_INVENTORY} element={
              <ProtectedRoute requiredRole="vendor">
                <VendorLayout><VendorInventory /></VendorLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.VENDOR_ORDERS} element={
              <ProtectedRoute requiredRole="vendor">
                <VendorLayout><VendorOrders /></VendorLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.VENDOR_ANALYTICS} element={
              <ProtectedRoute requiredRole="vendor">
                <VendorLayout><VendorAnalytics /></VendorLayout>
              </ProtectedRoute>
            } />
            <Route path={ROUTES.VENDOR_INQUIRIES} element={
              <ProtectedRoute requiredRole="vendor">
                <VendorLayout><VendorInquiries /></VendorLayout>
              </ProtectedRoute>
            } />

            {/* ── 404 ── */}
            <Route path="*" element={
              <PublicLayout>
                <div className="min-h-[70vh] flex items-center justify-center py-16 px-4 bg-[#F4F1E8]">
                  <div className="max-w-md w-full text-center space-y-4 bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-8 sm:p-12 shadow-soft">
                    <span className="font-serif text-7xl font-bold text-[#254336]">404</span>
                    <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">Page Not Found</h1>
                    <p className="text-xs sm:text-sm text-[#6B7A70]">The local market aisle or page you're searching for does not exist.</p>
                    <div className="pt-2">
                      <Link to="/customer" className="inline-flex px-6 py-3 rounded-xl bg-[#254336] text-white text-xs font-bold hover:bg-[#1D362B] transition-colors shadow-xs">
                        Browse Marketplace
                      </Link>
                    </div>
                  </div>
                </div>
              </PublicLayout>
            } />
          </Routes>
        </Suspense>

          {/* ── Floating Comparison Drawer ── */}
          <CompareDrawer />
        </CompareProvider>
      </LanguageProvider>

        {/* ── Global Toast Notifications ── */}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e293b',
              color: '#f8fafc',
              border: '1px solid #334155',
              borderRadius: '0.75rem',
            },
            success: { iconTheme: { primary: '#f97316', secondary: '#fff' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  )
}

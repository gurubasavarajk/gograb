import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, Store, ShoppingBag, User } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/hooks/useCart'

export default function MobileTabBar() {
  const location = useLocation()
  const { user } = useAuth()
  const { itemCount: cartCount } = useCart()

  // Do not render bottom bar on vendor dashboard routes
  if (location.pathname.startsWith('/vendor/dashboard') || location.pathname.startsWith('/vendor/onboarding')) {
    return null
  }

  const tabs = [
    { label: 'Home', to: ROUTES.CUSTOMER_HOME, icon: Home },
    { label: 'Shop', to: '/customer?category=All', icon: Store },
    { label: 'Cart', to: ROUTES.CART, icon: ShoppingBag, badge: cartCount },
    {
      label: 'Profile',
      to: user ? ROUTES.CUSTOMER_DASHBOARD : ROUTES.CUSTOMER_LOGIN,
      icon: User,
    },
  ]

  return (
    <nav
      aria-label="Mobile Navigation Bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F2]/95 backdrop-blur-md border-t border-[#E2DCCB] shadow-lift select-none"
    >
      <div className="grid grid-cols-4 h-16 max-w-md mx-auto">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.to || (tab.to === ROUTES.CUSTOMER_HOME && location.pathname === '/')
          const Icon = tab.icon

          return (
            <Link
              key={tab.label}
              to={tab.to}
              className={`flex flex-col items-center justify-center relative transition-colors ${
                isActive ? 'text-[#254336]' : 'text-[#6B7A70] hover:text-[#1F2A24]'
              }`}
            >
              <div className="relative">
                <Icon
                  size={20}
                  className={`transition-transform ${isActive ? 'scale-110 stroke-[2.3]' : 'stroke-[1.8]'}`}
                />
                {tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-[#F78B83] text-white text-[10px] font-bold flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </div>

              <span className={`text-[10px] mt-1 font-sans ${isActive ? 'font-bold' : 'font-medium'}`}>
                {tab.label}
              </span>

              {isActive && (
                <div className="absolute top-0 w-8 h-0.5 rounded-full bg-[#254336]" />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

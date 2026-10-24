export const ROUTES = {
  HOME: '/',
  ROLE_SELECTION: '/',
  LOCAL_SHOPS: '/shops',
  SHOP_STOREFRONT: '/shop/:slug',

  // Customer
  CUSTOMER_HOME:     '/customer',
  CUSTOMER_LOGIN:    '/customer/login',
  CUSTOMER_SIGNUP:   '/customer/signup',
  CUSTOMER_FORGOT:   '/customer/forgot-password',
  CUSTOMER_RESET:    '/customer/reset-password',
  CUSTOMER_DASHBOARD: '/customer/dashboard',
  PRODUCT_DETAIL:    '/products/:id',
  CART:              '/cart',
  WISHLIST:          '/wishlist',
  CHECKOUT:          '/checkout',
  ORDER_HISTORY:     '/customer/orders',
  ORDER_TRACKING:    '/customer/orders/:id',
  SAVED_ADDRESSES:   '/customer/addresses',

  // Vendor
  VENDOR_LOGIN:      '/vendor/login',
  VENDOR_SIGNUP:     '/vendor/signup',
  VENDOR_FORGOT:     '/vendor/forgot-password',
  VENDOR_RESET:      '/vendor/reset-password',
  VENDOR_ONBOARDING: '/vendor/onboarding',
  VENDOR_DASHBOARD:  '/vendor/dashboard',
  VENDOR_STOREFRONT: '/vendor/storefront',
  VENDOR_PRODUCTS:   '/vendor/products',
  VENDOR_ADD_PRODUCT: '/vendor/products/add',
  VENDOR_EDIT_PRODUCT: '/vendor/products/:id/edit',
  VENDOR_INVENTORY:  '/vendor/inventory',
  VENDOR_ORDERS:     '/vendor/orders',
  VENDOR_ANALYTICS:  '/vendor/analytics',
  VENDOR_INQUIRIES:  '/vendor/inquiries',

  // Common
  ACCESS_DENIED:     '/access-denied',
  DESIGN_PREVIEW:    '/design-preview',

  // Admin
  ADMIN_VERIFICATIONS: '/admin/verifications',
}

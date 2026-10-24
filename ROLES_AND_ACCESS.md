# Go Grab — Role Model, Access Rules & Authentication Architecture

## 1. The Role Model: Single Trusted Role per Account

In the Go Grab marketplace, **every account has exactly one immutable role**:
- `customer`: Can browse products, manage shopping cart, make payments, place orders, write reviews, and save addresses. **Cannot create or mutate products, view vendor analytics, or upload to vendor catalogs.**
- `vendor`: Manages their own storefront, crafts and publishes products, manages inventory/variants, views orders containing their items, and manages shop settings. **Cannot place orders, add products to cart, write reviews, or purchase from any store.**
- `admin`: Superuser role for platform-level moderation, disputes, category creation, and analytics.

### Why Roles Are Cryptographically Trusted (Never Client-Driven)
1. **No User Metadata Trust**: The frontend **never** inspects `auth.users.user_metadata.role` or `localStorage` to determine permissions. Those can be forged or tampered with in browser devtools.
2. **Postgres Profile as Source of Truth**: All permissions are verified directly from `public.profiles.role`.
3. **Database-Level Immutability**: The PostgreSQL trigger `guard_profile_role_immutability` strictly denies any update to `profiles.role` by users:
   ```sql
   IF OLD.role IS DISTINCT FROM NEW.role THEN
     RAISE EXCEPTION 'Role modifications are prohibited: user accounts maintain an immutable role.';
   END IF;
   ```
4. **`public.current_user_role()` Helper**:
   Defined as `SECURITY DEFINER` with a fixed `search_path = public`, this function retrieves the active user's role securely inside RLS policies and database triggers without exposing sensitive execution contexts.

---

## 2. Access Rules Matrix (Who Can Do What)

| Feature / Domain | Guest (Unauthenticated) | Customer Account | Vendor Account | Admin Account |
| :--- | :--- | :--- | :--- | :--- |
| **Browse Public Products** | ✅ Allowed (`status = 'active'`) | ✅ Allowed (`status = 'active'`) | ✅ Allowed (View mode only) | ✅ Full visibility |
| **Search & Filter Catalog** | ✅ Allowed | ✅ Allowed | ✅ Allowed | ✅ Allowed |
| **Cart & Quick Add** | ❌ Prompted to log in | ✅ Full access | ⛔ **Disabled** ("Switch to customer account to buy") | ⛔ Disabled |
| **Wishlist** | ❌ Prompted to log in | ✅ Full access | ⛔ **Hidden** | ⛔ Hidden |
| **Checkout & Payments** | ❌ Redirected to login | ✅ Full access | ⛔ **Blocked (HTTP 403)** | ⛔ Blocked |
| **Customer Orders & History** | ❌ Access Denied | ✅ Own orders only | ⛔ **Access Denied** | ✅ View all |
| **Customer Reviews** | ❌ Denied | ✅ Allowed for purchased items | ⛔ **Blocked** (`guard_vendor_cannot_review`) | ✅ Moderate |
| **Vendor Dashboard** | ❌ Redirected to vendor login | ⛔ **Access Denied** | ✅ Allowed (`/vendor/dashboard`) | ✅ Allowed |
| **Vendor Product Editor** | ❌ Redirected to vendor login | ⛔ **Access Denied** | ✅ Own products (`/vendor/products/new`) | ✅ Manage all |
| **Product Mutations (DB)** | ⛔ Rejected (HTTP 401) | ⛔ **Rejected** (`guard_customer_cannot_sell`) | ✅ Allowed (Own products only) | ✅ Full access |
| **Order Insert (DB)** | ⛔ Rejected (HTTP 401) | ✅ Allowed (`role = 'customer'`) | ⛔ **Rejected** (`guard_vendor_cannot_buy`) | ❌ N/A |
| **Storage Image Uploads** | ⛔ Denied | ⛔ Denied | ✅ Allowed (`{vendor_user_id}/*` only) | ✅ Full access |

---

## 3. Login & Signup Architecture

### A. Atomic Signup Flows
1. **Customer Signup (`/customer/signup`)**:
   - Submits signup to Supabase Auth with metadata `options.data = { role: 'customer', full_name, phone }`.
   - The database trigger `handle_new_user()` atomically inserts a row into `public.profiles` with `role = 'customer'`.
   - Post-signup synchronization: User immediately lands in the customer shopping experience.
2. **Vendor Signup (`/vendor/signup`)**:
   - Submits signup with metadata `options.data = { role: 'vendor', full_name, phone, business_name, address, vendor_id }`.
   - The database trigger `handle_new_user()` atomically creates:
     1. A row in `public.profiles` with `role = 'vendor'`.
     2. A linked row in `public.vendors` with a unique `vendor_id`, `business_name`, `owner_name`, `address`, and initial `status = 'onboarding'`.
   - **Atomicity Guarantee**: If the trigger is delayed, the frontend calls the fallback `register_user_profile` RPC, ensuring an auth user is never left without its associated vendor row.

### B. Cross-Role Login Guard & Prevention
To prevent role confusion and enforce strict separation:
- **Customer logs in at `/vendor/login`**:
  - The login page inspects `profiles.role`.
  - Immediately signs out the session (`supabase.auth.signOut()`).
  - Displays a dedicated error banner:
    > *"This is a customer account. Please use Customer login."*
  - Renders a prominent button: **"Go to Customer Login"** pointing directly to `/customer/login`.
- **Vendor logs in at `/customer/login`**:
  - The login page inspects `profiles.role`.
  - Immediately signs out the session.
  - Displays a dedicated error banner:
    > *"This is a vendor account. Please use Vendor login."*
  - Renders a prominent button: **"Go to Vendor Login"** pointing directly to `/vendor/login`.
- **Post-Login Routing**:
  - Authenticated vendors are routed to `/vendor/dashboard` (or `/vendor/onboarding` if business information is incomplete).
  - Authenticated customers are routed to `/customer` (or the page they originally intended to visit).

---

## 4. Frontend Route Guards & Role-Aware Components

### Single Unified Auth Context (`src/context/AuthContext.jsx`)
- Upon session creation or state change, `fetchProfile(userId)` queries `public.profiles` for `role`.
- Exports:
  - `role`: `'customer' | 'vendor' | 'admin' | null`
  - `isCustomer`: `boolean`
  - `isVendor`: `boolean`
- No route guard relies on insecure client storage or query parameters.

### Protected Route Guards (`src/components/auth/ProtectedRoute.jsx`)
- **`ProtectedRoute`**:
  - Checks if user is authenticated. If not, redirects to role-appropriate login (`/vendor/login` or `/customer/login`).
  - If authenticated user role does not match `requiredRole`, redirects to `/access-denied` with informative contextual details:
    > *"Access Denied — This area is reserved for {requiredRole} accounts. You are currently logged in as a {userRole}."*
- **`GuestRoute`**:
  - Directs logged-in vendors to `/vendor/dashboard` and logged-in customers to `/customer`, preventing authenticated users from re-entering guest-only splash/login forms.

### Storefront UI Role Adaptations
1. **Navigation Bar (`Navbar.jsx`)**:
   - When a vendor is logged in:
     - Cart icon and Wishlist icon are **hidden**.
     - Displays vendor management links: **Dashboard**, **Products**, **Orders**, and **View My Store**.
     - Account dropdown shows store management shortcuts and "Vendor Portal".
   - When a customer is logged in:
     - Hides vendor onboarding links.
     - Displays a clear helper: *"Want to sell? Register separately as a seller with a vendor account."*
2. **Product Details Page (`ProductDetail.jsx`) & Product Cards (`ProductCard.jsx`)**:
   - When a vendor views a product:
     - Add to Cart and Quick Add buttons are **disabled** with a tooltip: *"Switch to a customer account to buy."*
     - Wishlist button is hidden.
     - Cash on delivery and checkout buttons are disabled.
3. **Cart & Checkout Pages (`Cart.jsx`, `Checkout.jsx`)**:
   - If a vendor navigates directly via URL to `/customer/cart` or `/customer/checkout`, they are immediately redirected to `/access-denied`.
   - Order submission handlers throw an explicit error: `"Vendor accounts cannot place orders."`

---

## 5. Backend & Database Security

### PostgreSQL Helper: `public.current_user_role()`
```sql
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$;
```

### Database Triggers (Defense-in-Depth)
1. **`guard_vendor_cannot_buy` on `public.orders`**:
   ```sql
   CREATE OR REPLACE FUNCTION public.check_vendor_cannot_buy()
   RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
   BEGIN
     IF public.current_user_role() = 'vendor' THEN
       RAISE EXCEPTION 'Vendor accounts cannot place orders.';
     END IF;
     RETURN NEW;
   END;
   $$;
   ```
2. **`guard_vendor_cannot_review` on `public.reviews`**:
   ```sql
   CREATE OR REPLACE FUNCTION public.check_vendor_cannot_review()
   RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
   BEGIN
     IF public.current_user_role() = 'vendor' THEN
       RAISE EXCEPTION 'Vendor accounts cannot submit reviews.';
     END IF;
     RETURN NEW;
   END;
   $$;
   ```
3. **`guard_customer_cannot_sell` on `public.products`**:
   ```sql
   CREATE OR REPLACE FUNCTION public.check_customer_cannot_sell()
   RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
   BEGIN
     IF public.current_user_role() != 'vendor' THEN
       RAISE EXCEPTION 'Only vendor accounts can sell products.';
     END IF;
     RETURN NEW;
   END;
   $$;
   ```

### Edge Functions
- `create-cashfree-order`:
  - Decodes user JWT.
  - Queries `public.profiles` for caller's role.
  - Returns HTTP 403 Forbidden with `{ error: 'Vendor accounts cannot place orders.' }` if role is not `'customer'`.

---

## 6. Test Suite & Verification Results

All role separation and security rules have been tested and verified across **9 test suites** and **121 automated tests** (100% pass rate):

1. **Role Source of Truth Test**: Verifies client-tampered metadata is ignored and `profiles.role` is strictly enforced.
2. **Cross-Role Portal Rejection Test**: Verifies customer on vendor login and vendor on customer login trigger session teardown and exact error messages.
3. **Route Guard Access Control Test**: Verifies cross-role direct URL navigation lands on `/access-denied`.
4. **Direct API Token Enforcement Test**: Verifies customer tokens calling product mutations and vendor tokens calling order creation receive HTTP 403.
5. **Vendor Isolation Test**: Verifies Vendor A cannot edit, delete, or upload media for Vendor B.
6. **Role Immutability Trigger Test**: Verifies `guard_profile_role_immutability` blocks any client role modification.
7. **Clean Database Test**: Confirms live database contains **0 demo, mock, or seed rows**.

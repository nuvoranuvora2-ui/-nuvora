# PARISBELLE — Luxury Perfume E-Commerce

## Original Problem Statement
"اريد بنا متجر الكتروني" — User requested a luxury perfume store called PARISBELLE inspired by https://parisbelle-header-7i2c.arcada.app with:
- Pure white background, pure black text/elements
- Bilingual AR (default RTL) / EN with toggle in header
- Black top header bar: hamburger menu (right in RTL), language toggle, white center logo box, 3D back/cart/account buttons (left in RTL)
- White search bar with black border below header
- Hero ad carousel (admin-managed)
- Auth: Google (Emergent), Email/Password, Phone OTP with country code picker (Qatar +974 default, flag changes dynamically)
- Admin dashboard for products, categories, ads, brand logo, payment gateways, orders
- Payment gateways section in footer (admin-managed icons only — no real payment processing yet)
- Real DB-backed auth: passwords hashed with bcrypt + JWT; Google session_token cookies; phone OTP records

## Architecture
- **Backend**: FastAPI + MongoDB (Motor). JWT (email/phone) + cookie (Google) auth. Bcrypt password hashing. Emergent object storage for uploads. Twilio integration stubs (OTP_MOCK_MODE=true by default).
- **Frontend**: React 19 + react-router-dom 7 + Tailwind + Shadcn UI (rounded-none overrides, 2px black borders, brutalist drop-shadows). Sonner toasts. Fonts: Playfair Display + Outfit (EN) / Amiri + Tajawal (AR).
- **Endpoints (all /api)**: auth/{register,login,me,logout,google/session,phone/send-otp,phone/verify-otp}, categories CRUD, products CRUD, ads CRUD, brand GET/PUT, payment-gateways CRUD, orders POST/GET/admin status, files upload/download.

## What's Implemented (Feb 2026)
- ✅ Pure B&W luxury monochrome UI with RTL-first layout, language toggle persisting in localStorage
- ✅ Sticky black header with brand logo box (white) + 3D-styled icon buttons
- ✅ Side drawer menu with all 12 categories from DB
- ✅ Bilingual search bar (white with 2px black border)
- ✅ Hero carousel auto-advancing; arrows + dots; admin-managed
- ✅ Category grid (12 items), Summer Picks (horizontal scroll), marquee strip, Current Offers, Bundles, Promo tiles, Varied Products
- ✅ Product detail page with quantity picker and add-to-cart
- ✅ Cart drawer with qty inc/dec, remove, total, checkout CTA
- ✅ Checkout with country-code phone picker (Qatar +974 default flag, dynamic flag on change)
- ✅ Order success page, My Orders page
- ✅ Auth Modal: Google (Emergent OAuth — real flow), Email/Password (real bcrypt+JWT), Phone OTP (MOCK MODE — dev_code returned in response)
- ✅ Admin dashboard (6 tabs): Products, Categories, Ads, Payment Gateways, Brand, Orders
- ✅ Image uploads via Emergent object storage for products/ads/logo
- ✅ Footer with payment gateways grid (admin-managed icons), newsletter signup, social links
- ✅ 18 seeded sample products, 12 categories, 3 hero ads, 4 payment gateways at startup

## Test Credentials
- Admin: `admin@parisbelle.com` / `Admin@123`
- Phone OTP: MOCK mode — `send-otp` response contains `dev_code` field
- Twilio: slots in backend/.env, set OTP_MOCK_MODE=false when ready

## Backlog / Next Tasks
- **P0**: Hook Twilio for real OTP when keys are provided (flip OTP_MOCK_MODE)
- **P1**: Real payment processing (Stripe/PayPal) — currently icons only
- **P1**: Product reviews & ratings system (data shown is static)
- **P2**: Wishlist/Favorites
- **P2**: Coupons / discount codes
- **P2**: Multi-image gallery per product
- **P2**: Search autocomplete & filters (price, rating, brand)
- **P2**: Email order confirmations (Resend/SendGrid)
- **P2**: Customer reviews moderation in admin
- **P2**: Logo upload from admin → update `brand_settings.logo_url` (endpoint ready, UI inputs ready, only needs the user to actually upload)

## File Map
- backend/server.py — main app + all routes
- backend/auth_utils.py — JWT + bcrypt + cookie auth helper
- backend/storage.py — Emergent object storage init/put/get
- backend/seed.py — startup seeds (admin, categories, products, ads, brand, gateways)
- frontend/src/App.js — router with OAuth callback detection
- frontend/src/contexts/AppContext.jsx — global state
- frontend/src/components/layout/{Header,Footer,SideMenu,Layout}.jsx
- frontend/src/components/auth/AuthModal.jsx — 3 tabs + Google
- frontend/src/components/cart/CartDrawer.jsx
- frontend/src/components/product/ProductCard.jsx
- frontend/src/pages/{Home,CategoryPage,ProductDetail,Checkout,OrderSuccess,MyOrders,Admin,AuthCallback}.jsx
- frontend/src/lib/{api,i18n,countries}.js

# PARISBELLE — Luxury Perfume E-Commerce (Black & Gold Edition)

## Latest Update — Sophisticated Luxury Theme + Analytics + Extended Country Support

### 🎨 Theme Transformation (Applied)
The entire store now follows the **Sophisticated Deep Black + Rich Gold** aesthetic:
- **Background**: Warm cream/ivory `#FAF7F2` (not pure white — premium boutique feel)
- **Primary**: Deep black `#0A0A0A` for buttons and headers
- **Accent**: Rich gold `#C9A961` — borders on cards, button shadows, logo box trim, badges, top-product indicators
- **Soft 12px radius** globally on cards, buttons, badges, inputs
- **Minimal high-contrast 3D**: 4px black/gold drop-shadows that depress on click
- Theme is fully centralized in `frontend/src/config/theme.js` + injected as CSS vars on mount

### 📊 Admin Analytics Dashboard (NEW)
A 7th admin tab **"التحليلات / Analytics"** (now the default) showing:
- **4 KPI cards**: Total Revenue, Orders, Products, Customers
- **3 time-window cards**: Today, Last 7 days, Last 30 days (revenue + order count)
- **Bar chart**: Daily sales for the last 7 days (gold bars on cream)
- **Order status breakdown**: Live counts by status
- **Top sellers list**: 5 best-selling products with image, quantity, revenue
- Backend endpoint: `GET /api/admin/analytics` (admin-protected) returns full aggregation

### 🌍 Expanded Country Picker (NEW)
Replaced the basic Select with a custom **`CountryPicker`** component featuring:
- **51 countries** now supported (was 30)
- **Region-grouped**: GCC (6) | Arab World (16) | Middle East (Turkey, Iran) | Worldwide (US, EU, Asia, Oceania, Africa)
- **Search field** filters by name (AR/EN), country code, or dial code
- **Sticky region headers** scroll inside the popup
- **Default Qatar 🇶🇦 +974** with flag swapping dynamically on selection
- Used in both `AuthModal > Phone tab` and `Checkout > Phone`

---

## Files Added/Modified This Iteration
- `frontend/src/config/theme.js` — **rewritten** with luxury Black+Gold palette
- `frontend/src/index.css` — **rewritten** to consume CSS vars + soft radius + gold accents
- `frontend/src/lib/countries.js` — expanded to 51 countries, region-grouped + search helpers
- `frontend/src/components/CountryPicker.jsx` — **NEW** custom picker with search + region groups
- `frontend/src/components/admin/AnalyticsTab.jsx` — **NEW** full analytics dashboard with recharts
- `frontend/src/pages/Admin.jsx` — added 7th tab, restyled with new theme classes
- `frontend/src/components/auth/AuthModal.jsx` — uses CountryPicker, themed buttons
- `frontend/src/pages/Checkout.jsx` — uses CountryPicker
- `backend/server.py` — added `GET /api/admin/analytics` endpoint with aggregations

---

## Theme Customization Reference

To rebrand to ANY color scheme in 30 seconds, edit `frontend/src/config/theme.js`:
```js
colors: {
  primary: "#0A0A0A",         // Deep black → change to any color
  accent: "#C9A961",          // Gold → change to your accent
  background: "#FAF7F2",      // Cream → can be pure white or any tone
},
borders: { radius: "12px" }, // 0px for sharp, 12px for soft, 24px for pill
```
Or override via Vercel env vars without code change:
```
REACT_APP_COLOR_PRIMARY=#1A2238
REACT_APP_COLOR_ACCENT=#FFD700
REACT_APP_RADIUS=8px
```

---

## What's Implemented (Cumulative)
- ✅ Pure luxury B&W → now upgraded to Deep Black + Gold with cream backdrop
- ✅ Bilingual AR/EN with RTL-first + language toggle persistence
- ✅ Sticky black header with gold-trimmed logo box + 3D icon buttons
- ✅ Side drawer menu with 12 categories
- ✅ White search bar with soft radius
- ✅ Hero carousel auto-advancing (admin-managed)
- ✅ Category grid (12 items), Summer Picks (horizontal scroll), marquee, Current Offers, Bundles, Promo tiles, Varied Products
- ✅ Product detail page + cart drawer + checkout with international country picker
- ✅ Auth: Google (Emergent OAuth real), Email+password (bcrypt+JWT), Phone OTP (MOCK)
- ✅ My Orders + Admin (7 tabs): **Analytics**, Products, Categories, Ads, Payment Gateways, Brand, Orders
- ✅ Image uploads via Emergent Object Storage
- ✅ Footer with admin-managed payment gateways
- ✅ **51 countries** in phone picker with search + region grouping
- ✅ **Analytics dashboard** with charts + KPIs + top sellers
- ✅ Production-ready: Dockerfiles, docker-compose, vercel.json, netlify.toml, README, DEPLOYMENT.md

## Test Credentials
- Admin: `admin@parisbelle.com` / `Admin@123`
- Phone OTP: MOCK mode — `send-otp` response contains `dev_code`

## Next Tasks Backlog
- P1: Wire Twilio when keys provided (set `OTP_MOCK_MODE=false`)
- P1: Real Stripe/PayPal payment processing
- P2: Real customer reviews & ratings system
- P2: Wishlist / favorites
- P2: Coupons / discount codes
- P2: Multi-image gallery per product
- P2: Email order confirmations (Resend/SendGrid)

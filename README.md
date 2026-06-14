# PARISBELLE — Luxury Perfume E-Commerce

Bilingual (Arabic RTL / English LTR) luxury perfume boutique. React + FastAPI + MongoDB.
Pure monochrome aesthetic with 3D brutalist accents.

---

## ✨ Features
- Bilingual UI (AR default RTL, EN LTR) with live toggle
- Black header with brand logo box, 3D icon buttons (back / cart / account), side menu
- Hero ad carousel (admin-managed) + 12 category grid + product sections
- Auth: **Google** (Emergent OAuth), **Email + password** (bcrypt + JWT), **Phone OTP** (Twilio-ready, mock mode by default)
- Cart drawer + Checkout with international country-code phone picker (Qatar 🇶🇦 default)
- Admin dashboard (6 tabs): Products, Categories, Ads, Payment Gateways, Brand, Orders — full CRUD
- Image uploads via Emergent Object Storage
- Footer-displayed payment-gateway icons, fully admin-managed
- **Configurable theme** — change colors, fonts, radius globally from `frontend/src/config/theme.js`

---

## 🗂 Project Structure
```
/
├── backend/                FastAPI service
│   ├── server.py          Main app + all routes
│   ├── auth_utils.py      JWT + bcrypt + cookie auth
│   ├── storage.py         Emergent object storage helper
│   ├── seed.py            DB seed (admin, categories, products, ads...)
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/               React 19 + Tailwind + Shadcn UI
│   ├── src/
│   │   ├── config/theme.js         🎨 SINGLE SOURCE OF TRUTH for branding
│   │   ├── contexts/AppContext.jsx Global state (lang, user, cart, brand)
│   │   ├── lib/                    api, i18n, countries
│   │   ├── components/
│   │   │   ├── layout/             Header, Footer, SideMenu, Layout
│   │   │   ├── home/               HeroCarousel, CategoryGrid, Marquee, PromoTiles, Section
│   │   │   ├── product/            ProductCard, ProductGrid
│   │   │   ├── cart/               CartDrawer
│   │   │   ├── auth/               AuthModal
│   │   │   └── ui/                 Shadcn primitives
│   │   └── pages/                  Home, CategoryPage, ProductDetail, Checkout, Admin, ...
│   ├── package.json
│   ├── nginx.conf
│   ├── Dockerfile
│   └── .env.example
├── docker-compose.yml
└── README.md
```

---

## 🚀 Local Development

### Prerequisites
- Node 20+, Yarn
- Python 3.11+
- MongoDB 6+ running locally on `mongodb://localhost:27017`

### Backend
```bash
cd backend
cp .env.example .env          # then edit values
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend
```bash
cd frontend
cp .env.example .env          # set REACT_APP_BACKEND_URL
yarn install
yarn start                    # http://localhost:3000
```

---

## 🎨 Re-skin the Store in 60 Seconds
All branding lives in **`frontend/src/config/theme.js`**:

```js
export const themeConfig = {
  brand: { name: "PARISBELLE" },
  colors: { primary: "#000000", secondary: "#FFFFFF", ... },
  borders: { radius: "0px", width: "2px" },
  fonts: { englishHeading: "'Playfair Display', serif", ... },
  locale: { defaultLanguage: "ar", defaultCountryDial: "+974" },
};
```

You can also override any value via **build-time env vars** (`REACT_APP_COLOR_PRIMARY`, `REACT_APP_FONT_EN_HEAD`, `REACT_APP_RADIUS`, etc.) — see `frontend/.env.example`.

---

## 🔑 Default Credentials
| Account | Email | Password |
|---|---|---|
| Admin | `admin@parisbelle.com` | `Admin@123` |

Phone OTP is in **mock mode** — the response of `/api/auth/phone/send-otp` returns a `dev_code` field that you must use as the verification code. To switch to real Twilio, fill `TWILIO_*` keys in `backend/.env` and set `OTP_MOCK_MODE=false`.

---

## 🌐 Deploy to External Hosts

### Option A — Docker Compose (single host)
```bash
docker compose up -d --build
# Frontend: http://localhost:3000  |  Backend: http://localhost:8001
```

### Option B — Decoupled (Vercel + Railway/Render/Zeabur)
1. **Backend** (Railway / Render / Zeabur):
   - Deploy `/backend` folder.
   - Set env vars from `backend/.env.example`.
   - Build cmd: `pip install -r requirements.txt`
   - Start cmd: `uvicorn server:app --host 0.0.0.0 --port $PORT`
   - Add `CORS_ORIGINS=https://your-frontend.vercel.app` (no trailing slash).

2. **Frontend** (Vercel / Netlify / Cloudflare Pages):
   - Root: `/frontend`
   - Build cmd: `yarn build`
   - Output dir: `build`
   - Env vars: `REACT_APP_BACKEND_URL=https://your-backend.example.com`

3. **MongoDB**: MongoDB Atlas free tier works. Paste the connection string into `MONGO_URL`.

### Option C — Zeabur One-Click
Zeabur auto-detects both services from `docker-compose.yml`. Just set the required env vars in the dashboard and click Deploy.

---

## 🛡 Security Notes
- **Never commit `.env`** — `.gitignore` already excludes it.
- Replace `JWT_SECRET` with a long random string (≥32 chars) before going live.
- Set `CORS_ORIGINS` to specific origins in production (avoid `*`).

---

## 🧪 Testing
- Backend: `pytest backend/tests/` (regression baseline at 22 tests)
- All interactive elements expose `data-testid` for automated UI testing.

---

## 📦 Tech Stack
React 19 · React Router 7 · Tailwind 3 · Shadcn UI · Sonner · Framer Motion · Axios · FastAPI · Motor (MongoDB async) · PyJWT · Bcrypt · Twilio · Emergent Object Storage · Docker / Nginx.

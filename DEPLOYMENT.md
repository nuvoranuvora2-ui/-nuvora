# 🚀 PARISBELLE — Production Deployment Guide

This guide walks you through deploying PARISBELLE to production using **Vercel** (frontend) and **Railway** or **Zeabur** (backend) with **MongoDB Atlas** (database). Total setup time: ~25 minutes.

---

## 📋 Prerequisites

Before starting, you'll need free accounts on:
- ✅ [GitHub](https://github.com) — code repository
- ✅ [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) — free tier MongoDB cluster
- ✅ [Vercel](https://vercel.com) — frontend hosting (free)
- ✅ [Railway](https://railway.app) **or** [Zeabur](https://zeabur.com) — backend hosting

Optional:
- 🔑 [Twilio Console](https://console.twilio.com) — for real phone OTP (otherwise mock mode works fine)

---

## 1️⃣ Step 1 — Set Up MongoDB Atlas (Database)

### Create a free MongoDB cluster
1. Sign in at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Click **"Build a Database"** → choose **M0 Free** tier
3. Pick region closest to your backend host (e.g., `eu-west-1` if backend is in EU)
4. Cluster name: `parisbelle-prod`
5. Click **"Create"**

### Create a database user
1. In sidebar → **Database Access** → **"Add New Database User"**
2. Username: `parisbelle_app`
3. Password: click **"Autogenerate"** → **COPY & SAVE THIS PASSWORD** (you'll need it)
4. Built-in Role: **"Read and write to any database"**
5. Click **"Add User"**

### Allow connections from anywhere (for hosting)
1. In sidebar → **Network Access** → **"Add IP Address"**
2. Click **"Allow Access from Anywhere"** (0.0.0.0/0)
3. Click **"Confirm"**

### Get your connection string
1. Go back to **Database** → click **"Connect"** on your cluster
2. Choose **"Drivers"** → Python 3.6+
3. Copy the string. It looks like:
   ```
   mongodb+srv://parisbelle_app:<password>@parisbelle-prod.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
4. **Replace `<password>`** with the password you saved in the previous step.
5. **Save this final URL** — this is your `MONGO_URL`.

---

## 2️⃣ Step 2 — Deploy the Backend

Pick **Option A** (Railway) or **Option B** (Zeabur). They're equivalent.

### 🅰 Option A — Railway

1. Sign in at [railway.app](https://railway.app) with GitHub
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Select your **`parisbelle-store`** repository → click **"Add variables"** later
4. **CRITICAL — Set the root directory**:
   - Click on the deployed service → **Settings** → **"Source"**
   - **Root Directory**: `backend`
   - Click **"Update"**
5. **Add environment variables**: Go to **"Variables"** tab and add:

   | Key | Value |
   |---|---|
   | `MONGO_URL` | `mongodb+srv://...` (from Step 1) |
   | `DB_NAME` | `parisbelle` |
   | `JWT_SECRET` | A long random string (32+ chars) — generate at [randomkeygen.com](https://randomkeygen.com/) |
   | `CORS_ORIGINS` | `https://your-app.vercel.app` (you'll know after Step 3) — use `*` temporarily |
   | `EMERGENT_LLM_KEY` | (paste your Emergent LLM key, optional — only needed for image uploads) |
   | `DEFAULT_ADMIN_EMAIL` | `admin@parisbelle.com` |
   | `DEFAULT_ADMIN_PASSWORD` | A strong password — **change this!** |
   | `OTP_MOCK_MODE` | `true` (or `false` if you have Twilio keys) |
   | `TWILIO_ACCOUNT_SID` | (optional, from Twilio) |
   | `TWILIO_AUTH_TOKEN` | (optional, from Twilio) |
   | `TWILIO_VERIFY_SERVICE_SID` | (optional, from Twilio) |
   | `PORT` | `8001` |

6. **Generate a public URL**: Settings → **"Networking"** → **"Generate Domain"**
7. **Save this URL** — e.g., `https://parisbelle-backend-production.up.railway.app`
8. Wait for the build to finish (~3 min). Click **"Logs"** to watch progress.
9. Test it: open `https://<your-backend-url>/api/` in browser. You should see:
   ```json
   {"message": "PARISBELLE API", "status": "ok"}
   ```

### 🅱 Option B — Zeabur

1. Sign in at [zeabur.com](https://zeabur.com) with GitHub
2. **"Create Project"** → choose region
3. Click **"Deploy New Service"** → **"Git"** → select repo
4. In service settings → **"Root Directory"**: `backend`
5. **Build Command** (auto-detected from Dockerfile, leave default)
6. Add the same environment variables as Railway above
7. Under **"Networking"** → **"Generate Domain"** to get the public URL
8. Test `https://<your-backend>.zeabur.app/api/`

### 💡 Alternative — Render (also works)
Same steps; use **Web Service** with Docker and root `backend`.

---

## 3️⃣ Step 3 — Deploy the Frontend (Vercel)

1. Sign in at [vercel.com](https://vercel.com) with GitHub
2. **"Add New..."** → **"Project"**
3. Import your **`parisbelle-store`** repository
4. **CRITICAL settings**:
   - **Framework Preset**: `Create React App`
   - **Root Directory**: `frontend` ⚠️ (very important)
   - **Build Command**: `yarn build:vercel` (already configured in `vercel.json`)
   - **Output Directory**: `build`
5. **Environment Variables** — click **"Environment Variables"** and add:

   | Key | Value | Notes |
   |---|---|---|
   | `REACT_APP_BACKEND_URL` | `https://<your-backend-url>` | From Step 2 — **NO trailing slash** |

   Optional theme overrides (each maps to `frontend/src/config/theme.js`):

   | Key | Example |
   |---|---|
   | `REACT_APP_BRAND_NAME` | `PARISBELLE` |
   | `REACT_APP_COLOR_PRIMARY` | `#000000` |
   | `REACT_APP_COLOR_SECONDARY` | `#FFFFFF` |
   | `REACT_APP_RADIUS` | `0px` (or `12px` for soft-rounded) |
   | `REACT_APP_DEFAULT_LANG` | `ar` |
   | `REACT_APP_DEFAULT_COUNTRY_DIAL` | `+974` |

6. Click **"Deploy"** — wait ~2 min.
7. **Save the Vercel URL** — e.g., `https://parisbelle-store.vercel.app`

---

## 4️⃣ Step 4 — Update CORS on Backend

Now that you know the frontend URL, lock CORS:

1. Go to your backend (Railway/Zeabur) → **Variables**
2. Update `CORS_ORIGINS` from `*` to:
   ```
   https://parisbelle-store.vercel.app,https://parisbelle-store-*.vercel.app
   ```
   *(The second entry allows preview deployments)*
3. The service will auto-restart.

---

## 5️⃣ Step 5 — Final Smoke Test

Open your frontend URL and verify:

- ✅ Homepage loads with the PARISBELLE black header and hero carousel
- ✅ Categories grid shows 12 categories
- ✅ Click the menu icon → side drawer opens with categories
- ✅ Click the account icon → auth modal opens
- ✅ Click "Login" tab → use seeded admin credentials:
  - Email: `admin@parisbelle.com`
  - Password: (the one you set in `DEFAULT_ADMIN_PASSWORD`)
- ✅ After login → click account icon again → navigate to **"لوحة التحكم"** (Admin Dashboard)
- ✅ All 6 admin tabs work (Products, Categories, Ads, Payment Gateways, Brand, Orders)
- ✅ Add a test product / category / ad → verify it appears on the homepage
- ✅ Add an item to cart → checkout → order appears in admin orders tab

If anything fails, check:
1. Browser DevTools → **Network** tab → look for failed `/api/...` requests
2. Backend logs in Railway/Zeabur dashboard for errors
3. Verify `REACT_APP_BACKEND_URL` matches exactly (no trailing slash)
4. Verify `CORS_ORIGINS` includes your Vercel URL

---

## 🎨 Re-skin the Store in 60 Seconds

All branding is centralized. Two ways to change it:

### Option 1 — Edit theme file (commit + redeploy)
Edit `frontend/src/config/theme.js`:
```js
colors: {
  primary: "#8B0000",        // Dark red
  secondary: "#FFF8DC",      // Cream
  ...
},
borders: { radius: "12px" }, // Soft-rounded everywhere
fonts: { englishHeading: "'Cormorant Garamond', serif" },
```
Commit + push → Vercel auto-rebuilds.

### Option 2 — Override via Vercel Env Vars (no code change)
In Vercel dashboard → **Settings** → **Environment Variables**, add:
```
REACT_APP_COLOR_PRIMARY=#8B0000
REACT_APP_RADIUS=12px
```
Trigger a redeploy. Done.

---

## 🐳 Self-Host with Docker (Optional)

If you'd rather host everything on your own VPS:

```bash
git clone https://github.com/<your-username>/parisbelle-store.git
cd parisbelle-store
cp backend/.env.example backend/.env   # then edit with your values
docker compose up -d --build
```
- Frontend: `http://your-server-ip:3000`
- Backend: `http://your-server-ip:8001`

Use [Nginx Proxy Manager](https://nginxproxymanager.com/) or [Caddy](https://caddyserver.com/) for HTTPS + custom domain.

---

## 🔄 Continuous Deployment

Once connected, every `git push` to `main` will:
1. **Vercel** → auto-rebuild frontend (~2 min)
2. **Railway/Zeabur** → auto-rebuild backend (~3 min)

For staging deployments, push to a different branch (`develop`) — both platforms create preview environments automatically.

---

## 🔧 Troubleshooting

| Symptom | Fix |
|---|---|
| **"Network Error" in browser** | `REACT_APP_BACKEND_URL` is wrong or missing trailing slash issue |
| **CORS error** | Update `CORS_ORIGINS` on backend to include exact frontend URL |
| **Admin login fails** | Verify `DEFAULT_ADMIN_PASSWORD` was set; seed runs only on first startup |
| **Images don't upload** | `EMERGENT_LLM_KEY` not set on backend |
| **OTP doesn't arrive** | `OTP_MOCK_MODE=true` returns code in response under `dev_code`. For real SMS, set Twilio keys + `OTP_MOCK_MODE=false` |
| **Backend crashes on startup** | Check logs — likely a missing required env var (`MONGO_URL`, `JWT_SECRET`) |
| **MongoDB connection refused** | Atlas Network Access not set to 0.0.0.0/0 |

---

## 📞 Support
- **Admin credentials** are seeded automatically on first backend startup.
- **All secrets** are read from `.env` — never committed to GitHub (protected by `.gitignore`).
- **Database** persists everything except the in-memory OTP records (which expire in 10 min).

---

## ✅ Deployment Checklist

- [ ] MongoDB Atlas cluster created + user + network rule
- [ ] Backend deployed (Railway/Zeabur/Render) with all env vars
- [ ] Backend public URL works at `/api/`
- [ ] Frontend deployed (Vercel) with `REACT_APP_BACKEND_URL`
- [ ] `CORS_ORIGINS` updated to specific frontend URL (not `*`)
- [ ] `JWT_SECRET` is a strong unique random string
- [ ] `DEFAULT_ADMIN_PASSWORD` changed from default
- [ ] Logged in as admin and verified all 6 admin tabs work
- [ ] Placed a test order end-to-end
- [ ] Optional: Twilio keys added + `OTP_MOCK_MODE=false` for real SMS

🎉 **Congratulations — PARISBELLE is live!**

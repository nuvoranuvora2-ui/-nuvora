"""PARISBELLE perfume e-commerce backend (FastAPI + MongoDB)."""
import os
import uuid
import random
import logging
from pathlib import Path
from datetime import datetime, timedelta, timezone
from typing import Optional, List

from fastapi import (
    FastAPI,
    APIRouter,
    HTTPException,
    Depends,
    UploadFile,
    File,
    Header,
    Cookie,
    Query,
    Response,
    Request,
)
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr
import requests as http_requests

from auth_utils import (
    hash_password,
    verify_password,
    make_jwt,
    new_user_id,
    get_current_user as _get_current_user,
    require_admin,
)
from storage import init_storage, put_object, get_object, MIME_TYPES, APP_NAME
from seed import run_all_seeds

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

OTP_MOCK = os.environ.get("OTP_MOCK_MODE", "true").lower() == "true"
TWILIO_SID = os.environ.get("TWILIO_ACCOUNT_SID", "")
TWILIO_TOKEN = os.environ.get("TWILIO_AUTH_TOKEN", "")
TWILIO_VERIFY = os.environ.get("TWILIO_VERIFY_SERVICE_SID", "")

app = FastAPI(title="PARISBELLE API")
api = APIRouter(prefix="/api")


async def current_user_required(
    request: Request,
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None),
):
    return await _get_current_user(
        request, db, authorization=authorization, session_token=session_token, required=True
    )


async def current_user_optional(
    request: Request,
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None),
):
    return await _get_current_user(
        request, db, authorization=authorization, session_token=session_token, required=False
    )


async def admin_required(user=Depends(current_user_required)):
    return await require_admin(user)


class RegisterIn(BaseModel):
    email: EmailStr
    password: str
    name: str


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class SendOtpIn(BaseModel):
    country_code: str
    phone: str


class VerifyOtpIn(BaseModel):
    country_code: str
    phone: str
    code: str
    name: Optional[str] = None


class GoogleSessionIn(BaseModel):
    session_id: str


class CategoryIn(BaseModel):
    slug: str
    name_ar: str
    name_en: str
    image_url: Optional[str] = None
    order: int = 0


class ProductIn(BaseModel):
    name_ar: str
    name_en: str
    description_ar: Optional[str] = ""
    description_en: Optional[str] = ""
    price: float
    original_price: Optional[float] = None
    category_id: Optional[str] = None
    category_slug: Optional[str] = None
    image_url: Optional[str] = None
    stock: int = 50
    featured: bool = False
    is_offer: bool = False
    is_bundle: bool = False
    is_varied: bool = False


class AdIn(BaseModel):
    image_url: str
    title_ar: Optional[str] = ""
    title_en: Optional[str] = ""
    subtitle_ar: Optional[str] = ""
    subtitle_en: Optional[str] = ""
    link: Optional[str] = ""
    order: int = 0
    active: bool = True


class BrandIn(BaseModel):
    brand_name: Optional[str] = None
    logo_url: Optional[str] = None
    tagline_ar: Optional[str] = None
    tagline_en: Optional[str] = None


class PaymentGatewayIn(BaseModel):
    name: str
    icon_url: str
    active: bool = True
    order: int = 0


class CartItem(BaseModel):
    product_id: str
    quantity: int


class OrderIn(BaseModel):
    items: List[CartItem]
    customer_name: str
    customer_phone: str
    customer_email: Optional[str] = ""
    address: str
    city: str
    country: str
    payment_method: str = "cod"
    notes: Optional[str] = ""


def _iso():
    return datetime.now(timezone.utc).isoformat()


@api.get("/")
async def root():
    return {"message": "PARISBELLE API", "status": "ok"}


# ---------- AUTH: email/password ----------
@api.post("/auth/register")
async def register(payload: RegisterIn):
    email = payload.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(400, "Email already registered")
    uid = new_user_id()
    await db.users.insert_one(
        {
            "user_id": uid,
            "email": email,
            "name": payload.name,
            "password_hash": hash_password(payload.password),
            "provider": "email",
            "is_admin": False,
            "phone": None,
            "phone_verified": False,
            "picture": None,
            "created_at": _iso(),
        }
    )
    token = make_jwt(uid)
    return {"token": token, "user": {"user_id": uid, "email": email, "name": payload.name, "is_admin": False}}


@api.post("/auth/login")
async def login(payload: LoginIn):
    email = payload.email.lower()
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user or not user.get("password_hash"):
        raise HTTPException(401, "Invalid credentials")
    if not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(401, "Invalid credentials")
    token = make_jwt(user["user_id"])
    user.pop("password_hash", None)
    return {"token": token, "user": user}


@api.get("/auth/me")
async def me(user=Depends(current_user_required)):
    return user


@api.post("/auth/logout")
async def logout(response: Response, session_token: Optional[str] = Cookie(None)):
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


# ---------- AUTH: Phone OTP ----------
def _full_phone(country_code: str, phone: str) -> str:
    cc = country_code.strip()
    if not cc.startswith("+"):
        cc = "+" + cc
    digits = "".join(ch for ch in phone if ch.isdigit())
    return f"{cc}{digits}"


@api.post("/auth/phone/send-otp")
async def send_otp(payload: SendOtpIn):
    full = _full_phone(payload.country_code, payload.phone)
    if OTP_MOCK or not (TWILIO_SID and TWILIO_TOKEN and TWILIO_VERIFY):
        code = f"{random.randint(0, 999999):06d}"
        await db.otp_records.delete_many({"phone": full})
        await db.otp_records.insert_one(
            {
                "phone": full,
                "code": code,
                "attempts": 0,
                "expires_at": (datetime.now(timezone.utc) + timedelta(minutes=10)).isoformat(),
                "created_at": _iso(),
            }
        )
        logger.info(f"[OTP MOCK] {full} -> {code}")
        return {"status": "pending", "mock": True, "dev_code": code}
    try:
        from twilio.rest import Client
        tw = Client(TWILIO_SID, TWILIO_TOKEN)
        verification = tw.verify.v2.services(TWILIO_VERIFY).verifications.create(to=full, channel="sms")
        return {"status": verification.status, "mock": False}
    except Exception as e:
        raise HTTPException(400, f"OTP send failed: {e}")


@api.post("/auth/phone/verify-otp")
async def verify_otp(payload: VerifyOtpIn):
    full = _full_phone(payload.country_code, payload.phone)
    verified = False
    if OTP_MOCK or not (TWILIO_SID and TWILIO_TOKEN and TWILIO_VERIFY):
        rec = await db.otp_records.find_one({"phone": full}, sort=[("created_at", -1)])
        if not rec:
            raise HTTPException(400, "No OTP request found")
        exp = rec["expires_at"]
        if isinstance(exp, str):
            exp = datetime.fromisoformat(exp)
        if exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)
        if exp < datetime.now(timezone.utc):
            raise HTTPException(400, "OTP expired")
        if rec["code"] != payload.code:
            await db.otp_records.update_one({"_id": rec["_id"]}, {"$inc": {"attempts": 1}})
            raise HTTPException(400, "Invalid OTP")
        verified = True
        await db.otp_records.delete_many({"phone": full})
    else:
        try:
            from twilio.rest import Client
            tw = Client(TWILIO_SID, TWILIO_TOKEN)
            check = tw.verify.v2.services(TWILIO_VERIFY).verification_checks.create(to=full, code=payload.code)
            verified = check.status == "approved"
        except Exception as e:
            raise HTTPException(400, f"OTP verify failed: {e}")
    if not verified:
        raise HTTPException(400, "Invalid OTP")

    user = await db.users.find_one({"phone": full}, {"_id": 0})
    if not user:
        uid = new_user_id()
        user_doc = {
            "user_id": uid,
            "email": None,
            "name": payload.name or full,
            "phone": full,
            "phone_verified": True,
            "provider": "phone",
            "is_admin": False,
            "password_hash": None,
            "picture": None,
            "created_at": _iso(),
        }
        await db.users.insert_one(user_doc)
        user = {k: v for k, v in user_doc.items() if k not in ("password_hash", "_id")}
    else:
        await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"phone_verified": True}})
        user["phone_verified"] = True
        user.pop("password_hash", None)
    token = make_jwt(user["user_id"])
    return {"token": token, "user": user}


# ---------- AUTH: Google via Emergent ----------
@api.post("/auth/google/session")
async def google_session(payload: GoogleSessionIn, response: Response):
    try:
        r = http_requests.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": payload.session_id},
            timeout=15,
        )
        if r.status_code != 200:
            raise HTTPException(401, "Invalid session_id")
        data = r.json()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(401, f"Auth failed: {e}")

    email = (data.get("email") or "").lower()
    name = data.get("name") or email
    picture = data.get("picture")
    session_token = data["session_token"]

    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user:
        uid = new_user_id()
        await db.users.insert_one(
            {
                "user_id": uid,
                "email": email,
                "name": name,
                "picture": picture,
                "provider": "google",
                "is_admin": False,
                "phone": None,
                "phone_verified": False,
                "password_hash": None,
                "created_at": _iso(),
            }
        )
    else:
        uid = user["user_id"]
        await db.users.update_one({"user_id": uid}, {"$set": {"name": name, "picture": picture}})

    expires = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.insert_one(
        {
            "user_id": uid,
            "session_token": session_token,
            "expires_at": expires.isoformat(),
            "created_at": _iso(),
        }
    )
    response.set_cookie(
        key="session_token",
        value=session_token,
        max_age=7 * 24 * 3600,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
    )
    user_out = await db.users.find_one({"user_id": uid}, {"_id": 0, "password_hash": 0})
    jwt_token = make_jwt(uid)
    return {"token": jwt_token, "session_token": session_token, "user": user_out}


# ---------- CATEGORIES ----------
@api.get("/categories")
async def list_categories():
    return await db.categories.find({}, {"_id": 0}).sort("order", 1).to_list(200)


@api.post("/categories")
async def create_category(payload: CategoryIn, admin=Depends(admin_required)):
    doc = {"id": str(uuid.uuid4()), **payload.model_dump(), "created_at": _iso()}
    await db.categories.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.put("/categories/{cid}")
async def update_category(cid: str, payload: CategoryIn, admin=Depends(admin_required)):
    res = await db.categories.update_one({"id": cid}, {"$set": payload.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return await db.categories.find_one({"id": cid}, {"_id": 0})


@api.delete("/categories/{cid}")
async def delete_category(cid: str, admin=Depends(admin_required)):
    await db.categories.delete_one({"id": cid})
    return {"ok": True}


# ---------- PRODUCTS ----------
@api.get("/products")
async def list_products(
    category: Optional[str] = None,
    featured: Optional[bool] = None,
    offer: Optional[bool] = None,
    bundle: Optional[bool] = None,
    varied: Optional[bool] = None,
    search: Optional[str] = None,
    limit: int = 100,
):
    q = {}
    if category:
        q["category_slug"] = category
    if featured is not None:
        q["featured"] = featured
    if offer is not None:
        q["is_offer"] = offer
    if bundle is not None:
        q["is_bundle"] = bundle
    if varied is not None:
        q["is_varied"] = varied
    if search:
        q["$or"] = [
            {"name_ar": {"$regex": search, "$options": "i"}},
            {"name_en": {"$regex": search, "$options": "i"}},
        ]
    return await db.products.find(q, {"_id": 0}).limit(limit).to_list(limit)


@api.get("/products/{pid}")
async def get_product(pid: str):
    p = await db.products.find_one({"id": pid}, {"_id": 0})
    if not p:
        raise HTTPException(404, "Not found")
    return p


@api.post("/products")
async def create_product(payload: ProductIn, admin=Depends(admin_required)):
    data = payload.model_dump()
    original = data.get("original_price") or data["price"]
    discount = int(round((1 - data["price"] / original) * 100)) if original > data["price"] else 0
    doc = {
        "id": str(uuid.uuid4()),
        **data,
        "original_price": original,
        "discount_pct": discount,
        "rating": 4.5,
        "reviews_count": 0,
        "created_at": _iso(),
    }
    await db.products.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.put("/products/{pid}")
async def update_product(pid: str, payload: ProductIn, admin=Depends(admin_required)):
    data = payload.model_dump()
    original = data.get("original_price") or data["price"]
    data["original_price"] = original
    data["discount_pct"] = int(round((1 - data["price"] / original) * 100)) if original > data["price"] else 0
    res = await db.products.update_one({"id": pid}, {"$set": data})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return await db.products.find_one({"id": pid}, {"_id": 0})


@api.delete("/products/{pid}")
async def delete_product(pid: str, admin=Depends(admin_required)):
    await db.products.delete_one({"id": pid})
    return {"ok": True}


# ---------- ADS ----------
@api.get("/ads")
async def list_ads():
    return await db.ads.find({"active": True}, {"_id": 0}).sort("order", 1).to_list(50)


@api.get("/admin/ads")
async def admin_list_ads(admin=Depends(admin_required)):
    return await db.ads.find({}, {"_id": 0}).sort("order", 1).to_list(50)


@api.post("/ads")
async def create_ad(payload: AdIn, admin=Depends(admin_required)):
    doc = {"id": str(uuid.uuid4()), **payload.model_dump(), "created_at": _iso()}
    await db.ads.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.put("/ads/{aid}")
async def update_ad(aid: str, payload: AdIn, admin=Depends(admin_required)):
    res = await db.ads.update_one({"id": aid}, {"$set": payload.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return await db.ads.find_one({"id": aid}, {"_id": 0})


@api.delete("/ads/{aid}")
async def delete_ad(aid: str, admin=Depends(admin_required)):
    await db.ads.delete_one({"id": aid})
    return {"ok": True}


# ---------- BRAND ----------
@api.get("/brand")
async def get_brand():
    b = await db.brand_settings.find_one({"id": "main"}, {"_id": 0})
    return b or {"brand_name": "PARISBELLE", "logo_url": None}


@api.put("/brand")
async def update_brand(payload: BrandIn, admin=Depends(admin_required)):
    data = {k: v for k, v in payload.model_dump().items() if v is not None}
    data["updated_at"] = _iso()
    await db.brand_settings.update_one({"id": "main"}, {"$set": data}, upsert=True)
    return await db.brand_settings.find_one({"id": "main"}, {"_id": 0})


# ---------- PAYMENT GATEWAYS ----------
@api.get("/payment-gateways")
async def list_payment_gateways():
    return await db.payment_gateways.find({"active": True}, {"_id": 0}).sort("order", 1).to_list(50)


@api.get("/admin/payment-gateways")
async def admin_list_payment_gateways(admin=Depends(admin_required)):
    return await db.payment_gateways.find({}, {"_id": 0}).sort("order", 1).to_list(50)


@api.post("/payment-gateways")
async def create_payment_gateway(payload: PaymentGatewayIn, admin=Depends(admin_required)):
    doc = {"id": str(uuid.uuid4()), **payload.model_dump(), "created_at": _iso()}
    await db.payment_gateways.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.put("/payment-gateways/{gid}")
async def update_payment_gateway(gid: str, payload: PaymentGatewayIn, admin=Depends(admin_required)):
    res = await db.payment_gateways.update_one({"id": gid}, {"$set": payload.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return await db.payment_gateways.find_one({"id": gid}, {"_id": 0})


@api.delete("/payment-gateways/{gid}")
async def delete_payment_gateway(gid: str, admin=Depends(admin_required)):
    await db.payment_gateways.delete_one({"id": gid})
    return {"ok": True}


# ---------- ORDERS ----------
@api.post("/orders")
async def create_order(payload: OrderIn, user=Depends(current_user_optional)):
    total = 0.0
    items_out = []
    for it in payload.items:
        p = await db.products.find_one({"id": it.product_id}, {"_id": 0})
        if not p:
            continue
        line_total = p["price"] * it.quantity
        total += line_total
        items_out.append(
            {
                "product_id": p["id"],
                "name_ar": p["name_ar"],
                "name_en": p["name_en"],
                "price": p["price"],
                "image_url": p.get("image_url"),
                "quantity": it.quantity,
                "line_total": line_total,
            }
        )
    if not items_out:
        raise HTTPException(400, "No valid items")
    order_id = str(uuid.uuid4())
    doc = {
        "id": order_id,
        "user_id": user["user_id"] if user else None,
        "items": items_out,
        "total": total,
        "status": "pending",
        "customer_name": payload.customer_name,
        "customer_phone": payload.customer_phone,
        "customer_email": payload.customer_email,
        "address": payload.address,
        "city": payload.city,
        "country": payload.country,
        "payment_method": payload.payment_method,
        "notes": payload.notes,
        "created_at": _iso(),
    }
    await db.orders.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.get("/orders/my")
async def my_orders(user=Depends(current_user_required)):
    return await db.orders.find({"user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)


@api.get("/admin/orders")
async def admin_list_orders(admin=Depends(admin_required)):
    return await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)


@api.put("/admin/orders/{oid}/status")
async def update_order_status(oid: str, status: str = Query(...), admin=Depends(admin_required)):
    res = await db.orders.update_one({"id": oid}, {"$set": {"status": status}})
    if res.matched_count == 0:
        raise HTTPException(404, "Not found")
    return await db.orders.find_one({"id": oid}, {"_id": 0})


# ---------- ADMIN ANALYTICS ----------
@api.get("/admin/analytics")
async def admin_analytics(admin=Depends(admin_required)):
    """Aggregate sales metrics: totals, daily series (last 7 days), top products."""
    from collections import defaultdict
    orders = await db.orders.find({}, {"_id": 0}).to_list(5000)
    now = datetime.now(timezone.utc)
    today = now.date()
    week_ago = (now - timedelta(days=7)).date()
    month_ago = (now - timedelta(days=30)).date()

    total_revenue = 0.0
    revenue_today = 0.0
    revenue_week = 0.0
    revenue_month = 0.0
    orders_today = 0
    orders_week = 0
    orders_month = 0
    by_status = defaultdict(int)
    daily = defaultdict(float)
    product_qty = defaultdict(int)
    product_rev = defaultdict(float)
    product_meta = {}

    for o in orders:
        total = float(o.get("total") or 0)
        total_revenue += total
        by_status[o.get("status", "pending")] += 1
        created = o.get("created_at")
        if isinstance(created, str):
            try:
                created = datetime.fromisoformat(created)
            except Exception:
                continue
        if not created:
            continue
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        d = created.date()
        if d >= week_ago:
            daily[d.isoformat()] += total
        if d == today:
            revenue_today += total
            orders_today += 1
        if d >= week_ago:
            revenue_week += total
            orders_week += 1
        if d >= month_ago:
            revenue_month += total
            orders_month += 1
        for item in o.get("items", []):
            pid = item.get("product_id")
            qty = int(item.get("quantity") or 0)
            line = float(item.get("line_total") or item.get("price", 0) * qty)
            product_qty[pid] += qty
            product_rev[pid] += line
            if pid and pid not in product_meta:
                product_meta[pid] = {
                    "name_ar": item.get("name_ar"),
                    "name_en": item.get("name_en"),
                    "image_url": item.get("image_url"),
                    "price": item.get("price"),
                }

    # Build 7-day series (fills missing days with 0)
    daily_series = []
    for i in range(6, -1, -1):
        d = (now - timedelta(days=i)).date().isoformat()
        daily_series.append({"date": d, "total": round(daily.get(d, 0.0), 2)})

    # Top 5 products by quantity
    top_products = sorted(
        [
            {
                "product_id": pid,
                "quantity": product_qty[pid],
                "revenue": round(product_rev[pid], 2),
                **(product_meta.get(pid) or {}),
            }
            for pid in product_qty
        ],
        key=lambda x: x["quantity"],
        reverse=True,
    )[:5]

    total_products = await db.products.count_documents({})
    total_users = await db.users.count_documents({})

    return {
        "totals": {
            "revenue": round(total_revenue, 2),
            "orders": len(orders),
            "products": total_products,
            "users": total_users,
        },
        "today": {"revenue": round(revenue_today, 2), "orders": orders_today},
        "week": {"revenue": round(revenue_week, 2), "orders": orders_week},
        "month": {"revenue": round(revenue_month, 2), "orders": orders_month},
        "by_status": dict(by_status),
        "daily_series": daily_series,
        "top_products": top_products,
    }


# ---------- FILE UPLOAD ----------
@api.post("/files/upload")
async def upload_file(file: UploadFile = File(...), admin=Depends(admin_required)):
    filename = file.filename or "file.bin"
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "bin"
    content_type = file.content_type or MIME_TYPES.get(ext, "application/octet-stream")
    path = f"{APP_NAME}/uploads/{uuid.uuid4().hex}.{ext}"
    data = await file.read()
    result = put_object(path, data, content_type)
    file_id = str(uuid.uuid4())
    await db.files.insert_one(
        {
            "id": file_id,
            "storage_path": result["path"],
            "original_filename": filename,
            "content_type": content_type,
            "size": result.get("size", len(data)),
            "is_deleted": False,
            "created_at": _iso(),
        }
    )
    return {"id": file_id, "path": result["path"], "url": f"/api/files/{result['path']}"}


@api.get("/files/{path:path}")
async def download_file(path: str):
    record = await db.files.find_one({"storage_path": path, "is_deleted": False}, {"_id": 0})
    if not record:
        raise HTTPException(404, "File not found")
    data, ct = get_object(path)
    return Response(content=data, media_type=record.get("content_type", ct))


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    try:
        init_storage()
    except Exception as e:
        logger.warning(f"Storage init failed: {e}")
    try:
        await run_all_seeds(db)
        logger.info("Seed completed")
    except Exception as e:
        logger.exception(f"Seed failed: {e}")


@app.on_event("shutdown")
async def shutdown():
    client.close()

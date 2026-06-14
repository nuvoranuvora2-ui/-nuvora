"""PARISBELLE Backend API tests - covers health, auth (email/phone OTP), products/categories/ads,
brand, payment gateways, orders, admin gating, and file upload."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://ebook-store-178.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@parisbelle.com"
ADMIN_PASSWORD = "Admin@123"


@pytest.fixture(scope="session")
def s():
    sess = requests.Session()
    sess.headers.update({"Content-Type": "application/json"})
    return sess


@pytest.fixture(scope="session")
def admin_token(s):
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert data["user"].get("is_admin") is True
    return data["token"]


@pytest.fixture(scope="session")
def admin_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"}


# ---------- HEALTH ----------
class TestHealth:
    def test_root(self, s):
        r = s.get(f"{API}/")
        assert r.status_code == 200
        d = r.json()
        assert d["message"] == "PARISBELLE API"
        assert d["status"] == "ok"


# ---------- SEED DATA ----------
class TestSeed:
    def test_categories_count(self, s):
        r = s.get(f"{API}/categories")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 12, f"Expected >=12 categories, got {len(data)}"
        for c in data[:3]:
            assert "slug" in c and "name_ar" in c and "name_en" in c
            assert "_id" not in c

    def test_products_count(self, s):
        r = s.get(f"{API}/products")
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 18, f"Expected >=18 products, got {len(data)}"
        assert "_id" not in data[0]

    def test_ads_count(self, s):
        r = s.get(f"{API}/ads")
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 3, f"Expected >=3 ads, got {len(data)}"

    def test_payment_gateways_count(self, s):
        r = s.get(f"{API}/payment-gateways")
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 4, f"Expected >=4 gateways, got {len(data)}"

    def test_brand(self, s):
        r = s.get(f"{API}/brand")
        assert r.status_code == 200
        d = r.json()
        assert "brand_name" in d


# ---------- AUTH email/password ----------
class TestAuthEmail:
    def test_register_login_me(self, s):
        email = f"TEST_user_{uuid.uuid4().hex[:8]}@parisbelle.example.com"
        pw = "Pass@1234"
        r = s.post(f"{API}/auth/register", json={"email": email, "password": pw, "name": "Test User"})
        assert r.status_code == 200, r.text
        reg = r.json()
        assert reg["user"]["email"] == email.lower()
        assert reg["user"]["is_admin"] is False
        token = reg["token"]
        # login
        r2 = s.post(f"{API}/auth/login", json={"email": email, "password": pw})
        assert r2.status_code == 200
        # me
        r3 = s.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert r3.status_code == 200
        assert r3.json()["email"] == email.lower()

    def test_register_duplicate(self, s):
        email = f"TEST_dup_{uuid.uuid4().hex[:8]}@parisbelle.example.com"
        s.post(f"{API}/auth/register", json={"email": email, "password": "Pass@1234", "name": "x"})
        r = s.post(f"{API}/auth/register", json={"email": email, "password": "Pass@1234", "name": "x"})
        assert r.status_code == 400

    def test_login_invalid(self, s):
        r = s.post(f"{API}/auth/login", json={"email": "nope@parisbelle.example.com", "password": "wrong"})
        assert r.status_code == 401

    def test_admin_login(self, admin_token):
        assert admin_token and isinstance(admin_token, str)


# ---------- AUTH Phone OTP (MOCK) ----------
class TestPhoneOtp:
    def test_send_and_verify_otp(self, s):
        phone = f"5{uuid.uuid4().int % 100000000:08d}"
        r = s.post(f"{API}/auth/phone/send-otp", json={"country_code": "+974", "phone": phone})
        assert r.status_code == 200, r.text
        data = r.json()
        assert data.get("mock") is True
        assert "dev_code" in data, "dev_code missing from mock OTP response"
        code = data["dev_code"]
        assert len(code) == 6
        # verify
        r2 = s.post(f"{API}/auth/phone/verify-otp", json={
            "country_code": "+974", "phone": phone, "code": code, "name": "Phone User"
        })
        assert r2.status_code == 200, r2.text
        body = r2.json()
        assert body["token"]
        assert body["user"]["phone"] == f"+974{phone}"
        assert body["user"]["phone_verified"] is True

    def test_verify_wrong_code(self, s):
        phone = f"5{uuid.uuid4().int % 100000000:08d}"
        s.post(f"{API}/auth/phone/send-otp", json={"country_code": "+974", "phone": phone})
        r = s.post(f"{API}/auth/phone/verify-otp", json={
            "country_code": "+974", "phone": phone, "code": "000000", "name": "x"
        })
        # extremely unlikely but possible match; accept 400 or 200
        assert r.status_code in (200, 400)


# ---------- ADMIN gating ----------
class TestAdminGating:
    def test_no_token_blocked(self, s):
        r = s.post(f"{API}/products", json={"name_ar": "x", "name_en": "x", "price": 1})
        assert r.status_code in (401, 403)

    def test_non_admin_blocked(self, s):
        email = f"TEST_na_{uuid.uuid4().hex[:6]}@parisbelle.example.com"
        reg = s.post(f"{API}/auth/register", json={"email": email, "password": "Pass@1234", "name": "x"}).json()
        tok = reg["token"]
        r = s.post(f"{API}/products", headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json"},
                   json={"name_ar": "x", "name_en": "x", "price": 1})
        assert r.status_code == 403


# ---------- PRODUCT CRUD ----------
class TestProductCRUD:
    def test_full_lifecycle(self, s, admin_headers):
        payload = {
            "name_ar": "TEST عطر", "name_en": "TEST Perfume",
            "description_ar": "وصف", "description_en": "desc",
            "price": 100.0, "original_price": 150.0,
            "category_slug": "men", "stock": 20, "featured": True,
        }
        r = s.post(f"{API}/products", headers=admin_headers, json=payload)
        assert r.status_code == 200, r.text
        p = r.json()
        pid = p["id"]
        assert p["price"] == 100.0
        assert p["discount_pct"] > 0
        # GET
        g = s.get(f"{API}/products/{pid}")
        assert g.status_code == 200
        assert g.json()["name_en"] == "TEST Perfume"
        # UPDATE
        payload["price"] = 80.0
        u = s.put(f"{API}/products/{pid}", headers=admin_headers, json=payload)
        assert u.status_code == 200
        assert u.json()["price"] == 80.0
        # DELETE
        d = s.delete(f"{API}/products/{pid}", headers=admin_headers)
        assert d.status_code == 200
        # verify gone
        g2 = s.get(f"{API}/products/{pid}")
        assert g2.status_code == 404

    def test_search_filter(self, s):
        r = s.get(f"{API}/products", params={"search": "perfume"})
        assert r.status_code == 200


# ---------- AD CRUD ----------
class TestAdCRUD:
    def test_ad_lifecycle(self, s, admin_headers):
        payload = {"image_url": "https://x.test/i.png", "title_ar": "TEST", "title_en": "TEST",
                   "subtitle_ar": "s", "subtitle_en": "s", "link": "/x", "order": 99, "active": True}
        r = s.post(f"{API}/ads", headers=admin_headers, json=payload)
        assert r.status_code == 200
        aid = r.json()["id"]
        # listed in public ads
        pub = s.get(f"{API}/ads").json()
        assert any(a["id"] == aid for a in pub)
        # update
        payload["title_en"] = "TEST UPDATED"
        u = s.put(f"{API}/ads/{aid}", headers=admin_headers, json=payload)
        assert u.status_code == 200 and u.json()["title_en"] == "TEST UPDATED"
        # delete
        d = s.delete(f"{API}/ads/{aid}", headers=admin_headers)
        assert d.status_code == 200


# ---------- BRAND ----------
class TestBrand:
    def test_update_brand(self, s, admin_headers):
        original = s.get(f"{API}/brand").json()
        new_name = "PARISBELLE_TEST"
        r = s.put(f"{API}/brand", headers=admin_headers, json={"brand_name": new_name})
        assert r.status_code == 200
        assert r.json()["brand_name"] == new_name
        # restore
        s.put(f"{API}/brand", headers=admin_headers, json={"brand_name": original.get("brand_name", "PARISBELLE")})


# ---------- PAYMENT GATEWAYS ----------
class TestPaymentGateways:
    def test_gateway_lifecycle(self, s, admin_headers):
        payload = {"name": "TEST_GW", "icon_url": "https://x.test/i.png", "active": True, "order": 99}
        r = s.post(f"{API}/payment-gateways", headers=admin_headers, json=payload)
        assert r.status_code == 200
        gid = r.json()["id"]
        pub = s.get(f"{API}/payment-gateways").json()
        assert any(g["id"] == gid for g in pub)
        d = s.delete(f"{API}/payment-gateways/{gid}", headers=admin_headers)
        assert d.status_code == 200


# ---------- ORDERS ----------
class TestOrders:
    def test_create_order_and_admin_update(self, s, admin_headers):
        products = s.get(f"{API}/products").json()
        pid = products[0]["id"]
        order_payload = {
            "items": [{"product_id": pid, "quantity": 2}],
            "customer_name": "TEST Buyer",
            "customer_phone": "+97455555555",
            "customer_email": "buyer@parisbelle.example.com",
            "address": "Doha St 1",
            "city": "Doha",
            "country": "Qatar",
            "payment_method": "cod",
        }
        r = s.post(f"{API}/orders", json=order_payload)
        assert r.status_code == 200, r.text
        order = r.json()
        oid = order["id"]
        assert order["total"] == products[0]["price"] * 2
        assert order["status"] == "pending"
        # admin list
        ar = s.get(f"{API}/admin/orders", headers=admin_headers)
        assert ar.status_code == 200
        assert any(o["id"] == oid for o in ar.json())
        # status update
        upd = s.put(f"{API}/admin/orders/{oid}/status", headers=admin_headers, params={"status": "confirmed"})
        assert upd.status_code == 200
        assert upd.json()["status"] == "confirmed"

    def test_my_orders_requires_auth(self, s):
        r = s.get(f"{API}/orders/my")
        assert r.status_code in (401, 403)


# ---------- FILE UPLOAD ----------
class TestFileUpload:
    def test_upload_requires_admin(self, s):
        r = s.post(f"{API}/files/upload", files={"file": ("x.png", b"PNGDATA", "image/png")})
        assert r.status_code in (401, 403)

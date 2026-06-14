import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { assetUrl } from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Upload, Pencil, Trash2, Plus, Save } from "lucide-react";
import AnalyticsTab from "@/components/admin/AnalyticsTab";

export default function Admin() {
  const { user, lang, loadingUser } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loadingUser && (!user || !user.is_admin)) {
      toast.error("Admin only");
      navigate("/");
    }
  }, [user, loadingUser, navigate]);

  if (!user || !user.is_admin) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="admin-page">
      <h1 className="pb-display text-4xl sm:text-5xl font-bold mb-6 border-b-[1.5px] pb-border pb-3 pb-gold-line">
        {t(lang, "admin_dashboard")}
      </h1>
      <Tabs defaultValue="analytics">
        <TabsList className="pb-bg-surface border-[1.5px] pb-border pb-rounded p-0 h-auto flex flex-wrap">
          {["analytics", "products", "categories", "ads", "payment", "brand", "orders"].map((k) => (
            <TabsTrigger
              key={k}
              value={k}
              data-testid={`admin-tab-${k}`}
              className="rounded-none data-[state=active]:pb-bg-primary data-[state=active]:text-[var(--pb-color-primary-foreground)] font-bold tracking-wider text-xs sm:text-sm py-3 px-4 sm:px-5"
            >
              {labelFor(k, lang)}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="analytics" className="pt-6"><AnalyticsTab /></TabsContent>
        <TabsContent value="products" className="pt-6"><ProductsTab /></TabsContent>
        <TabsContent value="categories" className="pt-6"><CategoriesTab /></TabsContent>
        <TabsContent value="ads" className="pt-6"><AdsTab /></TabsContent>
        <TabsContent value="payment" className="pt-6"><PaymentTab /></TabsContent>
        <TabsContent value="brand" className="pt-6"><BrandTab /></TabsContent>
        <TabsContent value="orders" className="pt-6"><OrdersTab /></TabsContent>
      </Tabs>
    </div>
  );
}

function labelFor(k, lang) {
  const labels = {
    ar: { analytics: "التحليلات", products: "المنتجات", categories: "الأقسام", ads: "الإعلانات", payment: "بوابات الدفع", brand: "العلامة التجارية", orders: "الطلبات" },
    en: { analytics: "Analytics", products: "Products", categories: "Categories", ads: "Ads", payment: "Payment", brand: "Brand", orders: "Orders" },
  };
  return labels[lang][k];
}

// ============ FILE UPLOAD HELPER ============
async function uploadFile(file) {
  const fd = new FormData();
  fd.append("file", file);
  const { data } = await api.post("/files/upload", fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.url;
}

function FileUploadInput({ value, onChange, testid }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex items-center gap-2">
      {value && (
        <img src={assetUrl(value)} className="w-12 h-12 border border-black object-cover" alt="" />
      )}
      <input
        data-testid={`${testid}-url`}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://... or upload"
        className="flex-1 border-2 border-black h-10 px-2 bg-white outline-none text-xs"
      />
      <label className={`pb-3d px-3 h-10 cursor-pointer text-xs font-bold ${busy ? "opacity-50" : ""}`}>
        <Upload className="w-4 h-4" />
        <input
          data-testid={`${testid}-file`}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setBusy(true);
            try {
              const url = await uploadFile(f);
              onChange(url);
              toast.success("Uploaded");
            } catch (err) {
              toast.error("Upload failed");
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
    </div>
  );
}

// ============ PRODUCTS ============
function ProductsTab() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [cats, setCats] = useState([]);
  const refresh = () => api.get("/products?limit=500").then(({ data }) => setItems(data));
  useEffect(() => {
    refresh();
    api.get("/categories").then(({ data }) => setCats(data));
  }, []);
  const blank = {
    name_ar: "", name_en: "", description_ar: "", description_en: "",
    price: 0, original_price: 0, category_slug: cats[0]?.slug || "", image_url: "",
    stock: 50, featured: false, is_offer: false, is_bundle: false, is_varied: false,
  };
  const save = async (data) => {
    try {
      if (data.id) {
        await api.put(`/products/${data.id}`, data);
      } else {
        await api.post("/products", data);
      }
      toast.success("Saved");
      setEditing(null);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed");
    }
  };
  const del = async (id) => {
    if (!window.confirm("Delete?")) return;
    await api.delete(`/products/${id}`);
    refresh();
  };
  return (
    <div>
      <button data-testid="admin-add-product" onClick={() => setEditing({ ...blank })} className="bg-black text-white h-10 px-4 font-bold tracking-widest text-xs mb-4 flex items-center gap-2">
        <Plus className="w-4 h-4" /> ADD
      </button>
      <div className="border-2 border-black bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-black text-white">
            <tr><Th>Image</Th><Th>Name</Th><Th>Price</Th><Th>Cat</Th><Th>Flags</Th><Th /></tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="border-b border-black">
                <Td><img src={p.image_url} className="w-10 h-12 object-cover border border-black" alt="" /></Td>
                <Td>{p.name_ar}</Td>
                <Td>{p.price}</Td>
                <Td>{p.category_slug}</Td>
                <Td>{[p.featured && "F", p.is_offer && "O", p.is_bundle && "B", p.is_varied && "V"].filter(Boolean).join(" ")}</Td>
                <Td>
                  <div className="flex gap-1">
                    <button data-testid={`prod-edit-${p.id}`} onClick={() => setEditing(p)} className="p-1 hover:bg-black hover:text-white border border-black"><Pencil className="w-3 h-3" /></button>
                    <button data-testid={`prod-del-${p.id}`} onClick={() => del(p.id)} className="p-1 hover:bg-black hover:text-white border border-black"><Trash2 className="w-3 h-3" /></button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <ModalForm onClose={() => setEditing(null)} title={editing.id ? "Edit Product" : "Add Product"}>
          <Form2 data={editing} setData={setEditing} cats={cats} onSave={() => save(editing)} />
        </ModalForm>
      )}
    </div>
  );
}

function Form2({ data, setData, cats, onSave }) {
  const set = (k, v) => setData({ ...data, [k]: v });
  return (
    <div className="space-y-3">
      <Row><Lab>Name (AR)</Lab><Inp testid="pf-name-ar" v={data.name_ar} on={(v) => set("name_ar", v)} /></Row>
      <Row><Lab>Name (EN)</Lab><Inp testid="pf-name-en" v={data.name_en} on={(v) => set("name_en", v)} /></Row>
      <Row><Lab>Description (AR)</Lab><textarea data-testid="pf-desc-ar" value={data.description_ar} onChange={(e) => set("description_ar", e.target.value)} rows={2} className="flex-1 border-2 border-black p-2 outline-none" /></Row>
      <Row><Lab>Description (EN)</Lab><textarea data-testid="pf-desc-en" value={data.description_en} onChange={(e) => set("description_en", e.target.value)} rows={2} className="flex-1 border-2 border-black p-2 outline-none" /></Row>
      <Row><Lab>Price</Lab><Inp testid="pf-price" type="number" v={data.price} on={(v) => set("price", parseFloat(v))} /></Row>
      <Row><Lab>Original Price</Lab><Inp testid="pf-orig-price" type="number" v={data.original_price} on={(v) => set("original_price", parseFloat(v))} /></Row>
      <Row><Lab>Category</Lab>
        <select data-testid="pf-category" value={data.category_slug || ""} onChange={(e) => set("category_slug", e.target.value)} className="flex-1 border-2 border-black h-10 px-2 bg-white">
          {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name_ar} / {c.name_en}</option>)}
        </select>
      </Row>
      <Row><Lab>Image</Lab><div className="flex-1"><FileUploadInput testid="pf-image" value={data.image_url} onChange={(v) => set("image_url", v)} /></div></Row>
      <Row><Lab>Stock</Lab><Inp testid="pf-stock" type="number" v={data.stock} on={(v) => set("stock", parseInt(v) || 0)} /></Row>
      <div className="flex flex-wrap gap-4 pt-2">
        {[["featured", "Featured"], ["is_offer", "Offer"], ["is_bundle", "Bundle"], ["is_varied", "Varied"]].map(([k, l]) => (
          <label key={k} className="flex items-center gap-2 text-sm font-bold cursor-pointer">
            <input data-testid={`pf-${k}`} type="checkbox" checked={!!data[k]} onChange={(e) => set(k, e.target.checked)} className="w-4 h-4" />
            {l}
          </label>
        ))}
      </div>
      <button data-testid="pf-save" onClick={onSave} className="w-full bg-black text-white h-12 font-bold tracking-widest text-sm flex items-center justify-center gap-2 mt-4">
        <Save className="w-4 h-4" /> SAVE
      </button>
    </div>
  );
}

// ============ CATEGORIES ============
function CategoriesTab() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const refresh = () => api.get("/categories").then(({ data }) => setItems(data));
  useEffect(() => { refresh(); }, []);
  const blank = { slug: "", name_ar: "", name_en: "", image_url: "", order: 0 };
  const save = async () => {
    try {
      if (editing.id) await api.put(`/categories/${editing.id}`, editing);
      else await api.post("/categories", editing);
      toast.success("Saved");
      setEditing(null);
      refresh();
    } catch (e) { toast.error("Failed"); }
  };
  const del = async (id) => { if (window.confirm("?")) { await api.delete(`/categories/${id}`); refresh(); } };
  return (
    <div>
      <button data-testid="admin-add-cat" onClick={() => setEditing({ ...blank })} className="bg-black text-white h-10 px-4 font-bold tracking-widest text-xs mb-4 flex items-center gap-2"><Plus className="w-4 h-4" /> ADD</button>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {items.map((c) => (
          <div key={c.id} className="border-2 border-black p-3 bg-white">
            {c.image_url && <img src={c.image_url} className="w-full aspect-square object-cover border border-black mb-2" alt="" />}
            <p className="font-bold text-sm">{c.name_ar}</p>
            <p className="text-xs text-black/60">{c.name_en}</p>
            <p className="text-xs text-black/40">{c.slug}</p>
            <div className="flex gap-2 mt-2">
              <button onClick={() => setEditing(c)} className="flex-1 border border-black hover:bg-black hover:text-white text-xs py-1">EDIT</button>
              <button onClick={() => del(c.id)} className="flex-1 border border-black hover:bg-black hover:text-white text-xs py-1">DEL</button>
            </div>
          </div>
        ))}
      </div>
      {editing && (
        <ModalForm onClose={() => setEditing(null)} title="Category">
          <div className="space-y-3">
            <Row><Lab>Slug</Lab><Inp testid="cat-slug" v={editing.slug} on={(v) => setEditing({ ...editing, slug: v })} /></Row>
            <Row><Lab>Name AR</Lab><Inp testid="cat-name-ar" v={editing.name_ar} on={(v) => setEditing({ ...editing, name_ar: v })} /></Row>
            <Row><Lab>Name EN</Lab><Inp testid="cat-name-en" v={editing.name_en} on={(v) => setEditing({ ...editing, name_en: v })} /></Row>
            <Row><Lab>Image</Lab><div className="flex-1"><FileUploadInput testid="cat-image" value={editing.image_url} onChange={(v) => setEditing({ ...editing, image_url: v })} /></div></Row>
            <Row><Lab>Order</Lab><Inp type="number" v={editing.order} on={(v) => setEditing({ ...editing, order: parseInt(v) || 0 })} /></Row>
            <button data-testid="cat-save" onClick={save} className="w-full bg-black text-white h-12 font-bold tracking-widest mt-2">SAVE</button>
          </div>
        </ModalForm>
      )}
    </div>
  );
}

// ============ ADS ============
function AdsTab() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const refresh = () => api.get("/admin/ads").then(({ data }) => setItems(data));
  useEffect(() => { refresh(); }, []);
  const blank = { image_url: "", title_ar: "", title_en: "", subtitle_ar: "", subtitle_en: "", link: "", order: 0, active: true };
  const save = async () => {
    try {
      if (editing.id) await api.put(`/ads/${editing.id}`, editing);
      else await api.post("/ads", editing);
      toast.success("Saved");
      setEditing(null);
      refresh();
    } catch { toast.error("Failed"); }
  };
  const del = async (id) => { if (window.confirm("?")) { await api.delete(`/ads/${id}`); refresh(); } };
  return (
    <div>
      <button data-testid="admin-add-ad" onClick={() => setEditing({ ...blank })} className="bg-black text-white h-10 px-4 font-bold tracking-widest text-xs mb-4 flex items-center gap-2"><Plus className="w-4 h-4" /> ADD</button>
      <div className="space-y-3">
        {items.map((a) => (
          <div key={a.id} className="border-2 border-black p-3 bg-white flex gap-3">
            <img src={a.image_url} className="w-32 h-20 object-cover border border-black" alt="" />
            <div className="flex-1">
              <p className="font-bold">{a.title_ar} · {a.title_en}</p>
              <p className="text-xs text-black/60">{a.subtitle_ar}</p>
              <p className="text-xs text-black/40">{a.link} · order {a.order} · {a.active ? "active" : "off"}</p>
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => setEditing(a)} className="border border-black text-xs px-3 py-1">EDIT</button>
              <button onClick={() => del(a.id)} className="border border-black text-xs px-3 py-1">DEL</button>
            </div>
          </div>
        ))}
      </div>
      {editing && (
        <ModalForm onClose={() => setEditing(null)} title="Ad">
          <div className="space-y-3">
            <Row><Lab>Image</Lab><div className="flex-1"><FileUploadInput testid="ad-image" value={editing.image_url} onChange={(v) => setEditing({ ...editing, image_url: v })} /></div></Row>
            <Row><Lab>Title AR</Lab><Inp testid="ad-title-ar" v={editing.title_ar} on={(v) => setEditing({ ...editing, title_ar: v })} /></Row>
            <Row><Lab>Title EN</Lab><Inp testid="ad-title-en" v={editing.title_en} on={(v) => setEditing({ ...editing, title_en: v })} /></Row>
            <Row><Lab>Sub AR</Lab><Inp v={editing.subtitle_ar} on={(v) => setEditing({ ...editing, subtitle_ar: v })} /></Row>
            <Row><Lab>Sub EN</Lab><Inp v={editing.subtitle_en} on={(v) => setEditing({ ...editing, subtitle_en: v })} /></Row>
            <Row><Lab>Link</Lab><Inp v={editing.link} on={(v) => setEditing({ ...editing, link: v })} /></Row>
            <Row><Lab>Order</Lab><Inp type="number" v={editing.order} on={(v) => setEditing({ ...editing, order: parseInt(v) || 0 })} /></Row>
            <label className="flex items-center gap-2 font-bold cursor-pointer"><input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Active</label>
            <button data-testid="ad-save" onClick={save} className="w-full bg-black text-white h-12 font-bold tracking-widest mt-2">SAVE</button>
          </div>
        </ModalForm>
      )}
    </div>
  );
}

// ============ PAYMENT GATEWAYS ============
function PaymentTab() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const refresh = () => api.get("/admin/payment-gateways").then(({ data }) => setItems(data));
  useEffect(() => { refresh(); }, []);
  const blank = { name: "", icon_url: "", active: true, order: 0 };
  const save = async () => {
    try {
      if (editing.id) await api.put(`/payment-gateways/${editing.id}`, editing);
      else await api.post("/payment-gateways", editing);
      toast.success("Saved");
      setEditing(null);
      refresh();
    } catch { toast.error("Failed"); }
  };
  const del = async (id) => { if (window.confirm("?")) { await api.delete(`/payment-gateways/${id}`); refresh(); } };
  return (
    <div>
      <button data-testid="admin-add-pg" onClick={() => setEditing({ ...blank })} className="bg-black text-white h-10 px-4 font-bold tracking-widest text-xs mb-4 flex items-center gap-2"><Plus className="w-4 h-4" /> ADD</button>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {items.map((g) => (
          <div key={g.id} className="border-2 border-black p-3 bg-white">
            <div className="h-16 flex items-center justify-center mb-2 bg-white border border-black">
              <img src={g.icon_url} className="h-10 w-auto object-contain" alt={g.name} />
            </div>
            <p className="font-bold text-sm">{g.name}</p>
            <p className="text-xs text-black/40">{g.active ? "active" : "off"}</p>
            <div className="flex gap-2 mt-2">
              <button onClick={() => setEditing(g)} className="flex-1 border border-black text-xs py-1">EDIT</button>
              <button onClick={() => del(g.id)} className="flex-1 border border-black text-xs py-1">DEL</button>
            </div>
          </div>
        ))}
      </div>
      {editing && (
        <ModalForm onClose={() => setEditing(null)} title="Payment Gateway">
          <div className="space-y-3">
            <Row><Lab>Name</Lab><Inp testid="pg-name" v={editing.name} on={(v) => setEditing({ ...editing, name: v })} /></Row>
            <Row><Lab>Icon</Lab><div className="flex-1"><FileUploadInput testid="pg-icon" value={editing.icon_url} onChange={(v) => setEditing({ ...editing, icon_url: v })} /></div></Row>
            <Row><Lab>Order</Lab><Inp type="number" v={editing.order} on={(v) => setEditing({ ...editing, order: parseInt(v) || 0 })} /></Row>
            <label className="flex items-center gap-2 font-bold cursor-pointer"><input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Active</label>
            <button data-testid="pg-save" onClick={save} className="w-full bg-black text-white h-12 font-bold tracking-widest mt-2">SAVE</button>
          </div>
        </ModalForm>
      )}
    </div>
  );
}

// ============ BRAND ============
function BrandTab() {
  const { refreshBrand } = useApp();
  const [data, setData] = useState(null);
  useEffect(() => { api.get("/brand").then(({ data }) => setData(data)); }, []);
  if (!data) return null;
  const save = async () => {
    try {
      await api.put("/brand", data);
      toast.success("Saved");
      await refreshBrand();
    } catch { toast.error("Failed"); }
  };
  const set = (k, v) => setData({ ...data, [k]: v });
  return (
    <div className="max-w-2xl space-y-3" data-testid="brand-form">
      <Row><Lab>Brand Name</Lab><Inp testid="brand-name" v={data.brand_name || ""} on={(v) => set("brand_name", v)} /></Row>
      <Row><Lab>Logo</Lab>
        <div className="flex-1 space-y-2">
          <FileUploadInput testid="brand-logo" value={data.logo_url} onChange={(v) => set("logo_url", v)} />
          {data.logo_url && (
            <div className="bg-black p-3 inline-block">
              <img src={assetUrl(data.logo_url)} alt="" className="h-12 bg-white p-1" />
            </div>
          )}
        </div>
      </Row>
      <Row><Lab>Tagline AR</Lab><Inp v={data.tagline_ar || ""} on={(v) => set("tagline_ar", v)} /></Row>
      <Row><Lab>Tagline EN</Lab><Inp v={data.tagline_en || ""} on={(v) => set("tagline_en", v)} /></Row>
      <button data-testid="brand-save" onClick={save} className="bg-black text-white h-12 px-6 font-bold tracking-widest">SAVE</button>
    </div>
  );
}

// ============ ORDERS ============
function OrdersTab() {
  const [items, setItems] = useState([]);
  const refresh = () => api.get("/admin/orders").then(({ data }) => setItems(data));
  useEffect(() => { refresh(); }, []);
  const setStatus = async (id, status) => {
    await api.put(`/admin/orders/${id}/status?status=${status}`);
    refresh();
  };
  return (
    <div className="space-y-3">
      {items.length === 0 ? <p className="text-black/60">No orders</p> : items.map((o) => (
        <div key={o.id} className="border-2 border-black p-4 bg-white" data-testid={`admin-order-${o.id}`}>
          <div className="flex justify-between items-center mb-2 border-b border-black pb-2">
            <span className="font-bold tracking-widest text-sm">#{o.id.slice(0, 8)}</span>
            <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} className="border-2 border-black px-2 py-1 text-xs">
              {["pending", "processing", "shipped", "delivered", "cancelled"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="text-sm grid grid-cols-2 gap-2">
            <div><b>{o.customer_name}</b> · {o.customer_phone}</div>
            <div>{o.city}, {o.country}</div>
            <div className="col-span-2 text-black/60 text-xs">{o.address}</div>
          </div>
          <div className="mt-2 text-sm">{o.items.length} items · <b>{Math.round(o.total)} QAR</b></div>
        </div>
      ))}
    </div>
  );
}

// ============ Helpers ============
function ModalForm({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white border-2 border-black max-w-xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="bg-black text-white px-4 py-3 flex justify-between items-center sticky top-0">
          <span className="font-bold tracking-widest">{title}</span>
          <button onClick={onClose} className="pb-3d-dark w-7 h-7 text-xs">X</button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
function Row({ children }) { return <div className="flex flex-col sm:flex-row sm:items-center gap-2">{children}</div>; }
function Lab({ children }) { return <label className="sm:w-32 text-xs font-bold tracking-widest">{children}</label>; }
function Inp({ testid, v, on, type = "text" }) {
  return <input data-testid={testid} value={v ?? ""} type={type} onChange={(e) => on(e.target.value)} className="flex-1 border-2 border-black h-10 px-2 bg-white outline-none" />;
}
function Th({ children }) { return <th className="px-3 py-2 text-start text-xs font-bold tracking-widest">{children}</th>; }
function Td({ children }) { return <td className="px-3 py-2 text-sm">{children}</td>; }

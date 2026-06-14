import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import { COUNTRIES, getCountryByDial } from "@/lib/countries";
import api from "@/lib/api";
import { toast } from "sonner";
import { Mail, Phone, Lock, User as UserIcon } from "lucide-react";

export default function AuthModal() {
  const { authOpen, setAuthOpen, lang, login } = useApp();
  return (
    <Dialog open={authOpen} onOpenChange={setAuthOpen}>
      <DialogContent className="bg-white border-2 border-black rounded-none p-0 max-w-md" data-testid="auth-modal">
        <DialogHeader className="bg-black text-white px-6 py-4 border-b-2 border-black">
          <DialogTitle className="pb-display text-2xl font-bold tracking-widest text-white">
            {t(lang, "welcome_back")}
          </DialogTitle>
        </DialogHeader>
        <div className="p-6">
          <GoogleButton />
          <div className="flex items-center my-5 gap-3">
            <div className="flex-1 h-px bg-black/30" />
            <span className="text-xs tracking-widest text-black/60">{t(lang, "or")}</span>
            <div className="flex-1 h-px bg-black/30" />
          </div>
          <Tabs defaultValue="login">
            <TabsList className="grid grid-cols-3 w-full bg-white border-2 border-black rounded-none p-0 h-auto">
              <TabsTrigger value="login" className="rounded-none data-[state=active]:bg-black data-[state=active]:text-white font-bold tracking-wider text-xs py-2" data-testid="auth-tab-login">
                {t(lang, "tab_login")}
              </TabsTrigger>
              <TabsTrigger value="register" className="rounded-none data-[state=active]:bg-black data-[state=active]:text-white font-bold tracking-wider text-xs py-2" data-testid="auth-tab-register">
                {t(lang, "tab_register")}
              </TabsTrigger>
              <TabsTrigger value="phone" className="rounded-none data-[state=active]:bg-black data-[state=active]:text-white font-bold tracking-wider text-xs py-2" data-testid="auth-tab-phone">
                {t(lang, "tab_phone")}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="login" className="pt-4">
              <LoginForm onAuthed={login} />
            </TabsContent>
            <TabsContent value="register" className="pt-4">
              <RegisterForm onAuthed={login} />
            </TabsContent>
            <TabsContent value="phone" className="pt-4">
              <PhoneForm onAuthed={login} />
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function GoogleButton() {
  const { lang } = useApp();
  const onClick = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };
  return (
    <button
      data-testid="auth-google-btn"
      onClick={onClick}
      className="w-full pb-3d h-12 font-bold tracking-widest text-sm gap-3"
    >
      <svg width="20" height="20" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/>
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16.1 19 13 24 13c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
        <path fill="#4CAF50" d="M24 44c5.4 0 10.3-2.1 14-5.5l-6.5-5.3c-2 1.4-4.6 2.3-7.5 2.3-5.2 0-9.6-3.3-11.3-7.9l-6.6 5.1C9.6 39.6 16.2 44 24 44z"/>
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4 5.7l6.5 5.3c-.5.4 7-5 7-15 0-1.3-.1-2.3-.4-3.5z"/>
      </svg>
      {t(lang, "continue_google")}
    </button>
  );
}

function LoginForm({ onAuthed }) {
  const { lang } = useApp();
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password: pwd });
      onAuthed(data.token, data.user);
      toast.success(t(lang, "welcome_back"));
    } catch (err) {
      toast.error(err.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-3" data-testid="auth-login-form">
      <Field icon={Mail}>
        <input data-testid="login-email" required type="email" placeholder={t(lang, "email")} value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent outline-none" />
      </Field>
      <Field icon={Lock}>
        <input data-testid="login-password" required type="password" placeholder={t(lang, "password")} value={pwd} onChange={(e) => setPwd(e.target.value)} className="w-full bg-transparent outline-none" />
      </Field>
      <button data-testid="login-submit" disabled={loading} className="w-full bg-black text-white h-12 font-bold tracking-widest text-sm disabled:opacity-50">
        {t(lang, "sign_in")}
      </button>
    </form>
  );
}

function RegisterForm({ onAuthed }) {
  const { lang } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", { name, email, password: pwd });
      onAuthed(data.token, data.user);
      toast.success(t(lang, "create_account"));
    } catch (err) {
      toast.error(err.response?.data?.detail || "Register failed");
    } finally {
      setLoading(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-3" data-testid="auth-register-form">
      <Field icon={UserIcon}>
        <input data-testid="register-name" required placeholder={t(lang, "name")} value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-transparent outline-none" />
      </Field>
      <Field icon={Mail}>
        <input data-testid="register-email" required type="email" placeholder={t(lang, "email")} value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent outline-none" />
      </Field>
      <Field icon={Lock}>
        <input data-testid="register-password" required type="password" minLength={6} placeholder={t(lang, "password")} value={pwd} onChange={(e) => setPwd(e.target.value)} className="w-full bg-transparent outline-none" />
      </Field>
      <button data-testid="register-submit" disabled={loading} className="w-full bg-black text-white h-12 font-bold tracking-widest text-sm disabled:opacity-50">
        {t(lang, "sign_up")}
      </button>
    </form>
  );
}

function PhoneForm({ onAuthed }) {
  const { lang } = useApp();
  const [dial, setDial] = useState("+974");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [devCode, setDevCode] = useState("");
  const country = getCountryByDial(dial);

  const sendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/phone/send-otp", {
        country_code: dial,
        phone,
      });
      setStep(2);
      if (data.mock && data.dev_code) {
        setDevCode(data.dev_code);
        toast.success(`${lang === "ar" ? "كود التجربة" : "Dev OTP"}: ${data.dev_code}`);
      } else {
        toast.success(lang === "ar" ? "تم إرسال الكود" : "OTP sent");
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed");
    } finally {
      setLoading(false);
    }
  };
  const verify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/phone/verify-otp", {
        country_code: dial,
        phone,
        code: otp,
      });
      onAuthed(data.token, data.user);
      toast.success(lang === "ar" ? "تم التحقق" : "Verified");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  if (step === 1) {
    return (
      <form onSubmit={sendOtp} className="space-y-3" data-testid="auth-phone-form">
        <div className="flex gap-2 border-2 border-black">
          <Select value={dial} onValueChange={setDial}>
            <SelectTrigger
              data-testid="phone-country-select"
              className="w-32 rounded-none border-0 border-e-2 border-black bg-white h-12 focus:ring-0"
            >
              <SelectValue>
                <span className="flex items-center gap-2">
                  <span className="text-lg">{country.flag}</span>
                  <span className="text-sm font-bold">{country.dial}</span>
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-white border-2 border-black rounded-none max-h-72">
              {COUNTRIES.map((c) => (
                <SelectItem key={c.code} value={c.dial} className="rounded-none focus:bg-black focus:text-white">
                  <span className="flex items-center gap-2">
                    <span className="text-lg">{c.flag}</span>
                    <span className="text-sm">{lang === "ar" ? c.name_ar : c.name_en}</span>
                    <span className="text-xs text-black/60">{c.dial}</span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <input
            data-testid="phone-input"
            required
            type="tel"
            placeholder={t(lang, "phone")}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="flex-1 bg-transparent outline-none px-3"
          />
        </div>
        <button
          data-testid="phone-send-otp"
          disabled={loading}
          className="w-full bg-black text-white h-12 font-bold tracking-widest text-sm disabled:opacity-50"
        >
          {t(lang, "send_otp")}
        </button>
      </form>
    );
  }
  return (
    <form onSubmit={verify} className="space-y-3" data-testid="auth-otp-form">
      <p className="text-sm text-black/70">
        {t(lang, "enter_otp")}{" "}
        <span className="font-bold">
          {country.flag} {dial} {phone}
        </span>
      </p>
      {devCode && (
        <p className="text-xs bg-black text-white px-3 py-2 tracking-widest" data-testid="phone-dev-code">
          DEV CODE: {devCode}
        </p>
      )}
      <Field icon={Lock}>
        <input
          data-testid="otp-input"
          required
          inputMode="numeric"
          maxLength={6}
          placeholder="000000"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          className="w-full bg-transparent outline-none tracking-[0.5em] font-bold text-center"
        />
      </Field>
      <button
        data-testid="otp-verify"
        disabled={loading}
        className="w-full bg-black text-white h-12 font-bold tracking-widest text-sm disabled:opacity-50"
      >
        {t(lang, "verify")}
      </button>
      <button
        type="button"
        onClick={() => setStep(1)}
        className="w-full text-xs text-black/60 hover:text-black underline"
      >
        {lang === "ar" ? "تغيير الرقم" : "Change number"}
      </button>
    </form>
  );
}

function Field({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-3 border-2 border-black px-3 h-12 bg-white">
      <Icon className="w-4 h-4 flex-shrink-0" />
      {children}
    </div>
  );
}

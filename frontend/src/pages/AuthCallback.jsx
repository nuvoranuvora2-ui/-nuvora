import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "@/lib/api";
import { useApp } from "@/contexts/AppContext";

export default function AuthCallback() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useApp();
  const processed = React.useRef(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;
    const hash = window.location.hash || location.hash;
    const params = new URLSearchParams(hash.replace(/^#/, ""));
    const sessionId = params.get("session_id");
    if (!sessionId) {
      navigate("/", { replace: true });
      return;
    }
    (async () => {
      try {
        const { data } = await api.post("/auth/google/session", { session_id: sessionId });
        login(data.token, data.user);
        // Clean URL
        window.history.replaceState({}, document.title, "/");
        navigate("/", { replace: true });
      } catch (e) {
        setError(e.response?.data?.detail || "Auth failed");
        setTimeout(() => navigate("/", { replace: true }), 2000);
      }
    })();
  }, [location, login, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center">
        <div className="pb-logo-box inline-block mb-6 bg-black text-white border-black">PARISBELLE</div>
        <p className="text-sm tracking-widest">{error || "Authenticating..."}</p>
      </div>
    </div>
  );
}

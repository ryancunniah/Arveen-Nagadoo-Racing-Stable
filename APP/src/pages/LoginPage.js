import React, { useState } from 'react';
import { COLORS } from '../constants';
import { Input } from '../components/UI';
import { supabase } from '../supabase';

export default function LoginPage({ onLogin }) {
  const [creds, setCreds] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!creds.email || !creds.password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    setError("");

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: creds.email,
      password: creds.password,
    });

    setLoading(false);

    if (authError) {
      setError(authError.message);
    } else if (data.session) {
      onLogin(data.session.user);
    }
  };

  const handleKey = (e) => { if (e.key === "Enter") handleLogin(); };

  const inputStyle = {
    background: "rgba(255,255,255,0.08)",
    color: "#fff",
    borderColor: "rgba(245,200,0,0.3)",
  };

  return (
    <div style={{ minHeight: "100vh", background: COLORS.primary, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 4, background: COLORS.accent }} />

      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <img src="/logo.jpg" alt="Arveen Nagadoo Racing" style={{ width: 140, height: 140, borderRadius: "50%", border: "3px solid #F5C800", objectFit: "cover" }} />
        </div>

        <div style={{ background: "#111111", border: "1px solid rgba(245,200,0,0.25)", borderRadius: 16, padding: 32 }}>
          <h2 style={{ margin: "0 0 24px", fontFamily: "'Playfair Display', serif", color: COLORS.accent, fontSize: 20, textAlign: "center" }}>
            Admin Sign In
          </h2>

          {error && (
            <div style={{ background: "rgba(184,50,50,0.15)", border: "1px solid rgba(184,50,50,0.4)", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#ff8a8a" }}>
              {error}
            </div>
          )}

          <Input label="Email" type="email" value={creds.email} onChange={(e) => setCreds({ ...creds, email: e.target.value })} onKeyDown={handleKey} placeholder="you@email.com" style={inputStyle} />
          <Input label="Password" type="password" value={creds.password} onChange={(e) => setCreds({ ...creds, password: e.target.value })} onKeyDown={handleKey} placeholder="••••••••" style={inputStyle} />

          <button onClick={handleLogin} disabled={loading} style={{ width: "100%", padding: "14px", background: loading ? "rgba(245,200,0,0.5)" : COLORS.accent, color: COLORS.primary, border: "none", borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", letterSpacing: 0.5, marginTop: 8 }}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
}

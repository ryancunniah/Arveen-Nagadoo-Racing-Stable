import React, { useState } from 'react';
import { COLORS, RACE_EVENTS, RELATIONS } from '../constants';
import { Input, Select } from '../components/UI';
import { supabase } from '../supabase';

export default function PublicCheckin() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", horse: "", relation: "Guest", race_event: RACE_EVENTS[0] });
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [horseOptions, setHorseOptions] = useState([]);

  React.useEffect(() => {
    supabase.from('horses').select('name').then(({ data }) => {
      const names = (data || []).map((h) => h.name);
      setHorseOptions(names);
      if (names.length) setForm((f) => ({ ...f, horse: names[0] }));
    });
  }, []);

  const handleSubmit = async () => {
    if (!form.name || !form.email) return;
    setSaving(true);
    await supabase.from('checkins').insert([{
      name: form.name, email: form.email, phone: form.phone,
      horse: form.horse, relation: form.relation,
      race_event: form.race_event,
      date: new Date().toISOString().split("T")[0],
      time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    }]);
    setSaving(false);
    setSubmitted(true);
  };

  const inputStyle = { background: "rgba(255,255,255,0.08)", color: "#fff", borderColor: "rgba(245,200,0,0.3)" };

  if (submitted) {
    return (
      <div style={{ minHeight: "100vh", background: COLORS.primary, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
        <div style={{ textAlign: "center", color: "#fff", maxWidth: 400 }}>
          <img src="/logo.jpg" alt="Arveen Nagadoo Racing" style={{ width: 110, height: 110, borderRadius: "50%", border: `3px solid ${COLORS.accent}`, objectFit: "cover", marginBottom: 20 }} />
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, margin: "0 0 12px", color: COLORS.accent }}>Welcome!</h2>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 16, lineHeight: 1.6 }}>Your check-in has been recorded. Enjoy the races!</p>
          <div style={{ marginTop: 24, padding: "16px 24px", background: "rgba(245,200,0,0.08)", borderRadius: 12, border: `1px solid rgba(245,200,0,0.3)` }}>
            <p style={{ margin: 0, fontSize: 14, color: COLORS.accentLight }}>{form.name} · {form.horse}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: COLORS.primary, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 480 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <img src="/logo.jpg" alt="Arveen Nagadoo Racing" style={{ width: 110, height: 110, borderRadius: "50%", border: `3px solid ${COLORS.accent}`, objectFit: "cover", marginBottom: 12 }} />
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, margin: 0 }}>Owner's Box · Race Day Check-in</p>
        </div>

        <div style={{ background: "#111111", border: `1px solid rgba(245,200,0,0.25)`, borderRadius: 16, padding: 32 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ gridColumn: "1 / -1" }}>
              <Input label="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" style={inputStyle} />
            </div>
            <Input label="Email *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" style={inputStyle} />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+230 ..." style={inputStyle} />
          </div>
          <Select label="Horse" value={form.horse} onChange={(e) => setForm({ ...form, horse: e.target.value })} options={horseOptions.length ? horseOptions.map((h) => ({ value: h, label: h })) : [{ value: "", label: "No horses yet" }]} style={inputStyle} />
          <Select label="Your Relation" value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })} options={RELATIONS.map((r) => ({ value: r, label: r }))} style={inputStyle} />
          <Select label="Race Event" value={form.race_event} onChange={(e) => setForm({ ...form, race_event: e.target.value })} options={RACE_EVENTS.map((r) => ({ value: r, label: r }))} style={inputStyle} />

          <button onClick={handleSubmit} disabled={saving} style={{
            width: "100%", padding: "14px", background: COLORS.accent, color: COLORS.primary,
            border: "none", borderRadius: 10, fontSize: 15, fontWeight: 700,
            cursor: saving ? "not-allowed" : "pointer", marginTop: 8, opacity: saving ? 0.7 : 1,
          }}>
            {saving ? "Checking in..." : "Check In ✓"}
          </button>
        </div>
      </div>
    </div>
  );
}

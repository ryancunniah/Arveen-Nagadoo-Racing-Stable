import React, { useState } from 'react';
import { COLORS, GENDERS, HORSE_STATUSES } from '../constants';
import { Badge, Modal, Input, Select, Btn, PageHeader } from '../components/UI';
import { supabase } from '../supabase';

const STATUS_COLORS = { Active: "green", Injured: "red", Retired: "default", Training: "blue" };

export default function HorsesPage({ data, refresh }) {
  const [showModal, setShowModal] = useState(false);
  const [selectedHorse, setSelectedHorse] = useState(null);
  const [saving, setSaving] = useState(false);
  const emptyForm = { name: "", breed: "", colour: "", age: "", gender: "Stallion", trainer: "", jockey: "", stall: "", wins: "", races: "", last_race: "", status: "Active", notes: "" };
  const [form, setForm] = useState(emptyForm);

  const openAdd = () => { setForm(emptyForm); setSelectedHorse(null); setShowModal(true); };
  const openEdit = (horse) => {
    setSelectedHorse(horse);
    setForm({
      name: horse.name || "", breed: horse.breed || "", colour: horse.colour || "",
      age: horse.age || "", gender: horse.gender || "Stallion",
      trainer: horse.trainer || "", jockey: horse.jockey || "",
      stall: horse.stall || "", wins: horse.wins || "", races: horse.races || "",
      last_race: horse.last_race || "", status: horse.status || "Active", notes: horse.notes || "",
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name) return;
    setSaving(true);

    const payload = {
      name: form.name,
      breed: form.breed || null,
      colour: form.colour || null,
      age: form.age !== "" ? Number(form.age) : null,
      gender: form.gender || null,
      trainer: form.trainer || null,
      jockey: form.jockey || null,
      stall: form.stall || null,
      wins: form.wins !== "" ? Number(form.wins) : 0,
      races: form.races !== "" ? Number(form.races) : 0,
      last_race: form.last_race !== "" ? form.last_race : null,
      status: form.status || "Active",
      notes: form.notes || null,
    };

    let error;
    if (selectedHorse) {
      ({ error } = await supabase.from('horses').update(payload).eq('id', selectedHorse.id));
    } else {
      ({ error } = await supabase.from('horses').insert([payload]));
    }

    if (error) {
      alert('Error saving horse: ' + error.message);
      setSaving(false);
      return;
    }

    await refresh();
    setSaving(false);
    setShowModal(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Remove this horse?")) {
      await supabase.from('horses').delete().eq('id', id);
      await refresh();
    }
  };

  const horses = data.horses || [];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <PageHeader title="Horse List" subtitle={`${horses.length} registered horse${horses.length !== 1 ? "s" : ""}`} />
        <Btn onClick={openAdd}>+ Add Horse</Btn>
      </div>

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 24 }}>
        {HORSE_STATUSES.map((status) => {
          const count = horses.filter((h) => h.status === status).length;
          const accent = status === "Active" ? COLORS.success : status === "Injured" ? COLORS.danger : status === "Training" ? COLORS.info : COLORS.muted;
          return (
            <div key={status} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "16px 20px", borderLeft: `4px solid ${accent}` }}>
              <p style={{ margin: 0, fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 0.8, fontWeight: 700 }}>{status}</p>
              <p style={{ margin: "4px 0 0", fontSize: 24, fontWeight: 700, color: COLORS.text, fontFamily: "'Playfair Display', serif" }}>{count}</p>
            </div>
          );
        })}
      </div>

      {/* Horse cards grid */}
      {horses.length === 0 ? (
        <div style={{ background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: 48, textAlign: "center" }}>
          <span style={{ fontSize: 48 }}>🐴</span>
          <p style={{ margin: "12px 0 0", color: COLORS.muted, fontSize: 14 }}>No horses yet. Add your first horse to get started.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
          {horses.map((horse) => {
            const winRate = horse.races > 0 ? ((horse.wins / horse.races) * 100).toFixed(0) : 0;
            return (
              <div key={horse.id} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
                <div style={{ background: COLORS.primary, padding: "20px 20px 16px", borderBottom: `3px solid ${COLORS.accent}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontSize: 28, marginBottom: 4 }}>🐴</div>
                      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: COLORS.accent, fontFamily: "'Playfair Display', serif" }}>{horse.name}</h3>
                      <p style={{ margin: "2px 0 0", fontSize: 12, color: "rgba(255,255,255,0.5)" }}>
                        {[horse.colour, horse.breed, horse.gender].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <Badge color={STATUS_COLORS[horse.status] || "default"}>{horse.status}</Badge>
                  </div>
                </div>

                <div style={{ padding: 20 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                    <div style={{ background: COLORS.bg, borderRadius: 8, padding: "10px 12px" }}>
                      <p style={{ margin: 0, fontSize: 10, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}>Age</p>
                      <p style={{ margin: "2px 0 0", fontSize: 15, fontWeight: 700, color: COLORS.text }}>{horse.age ? `${horse.age} yrs` : "—"}</p>
                    </div>
                    <div style={{ background: COLORS.bg, borderRadius: 8, padding: "10px 12px" }}>
                      <p style={{ margin: 0, fontSize: 10, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}>Win Rate</p>
                      <p style={{ margin: "2px 0 0", fontSize: 15, fontWeight: 700, color: COLORS.accentDark }}>{horse.races > 0 ? `${winRate}%` : "—"}</p>
                    </div>
                    <div style={{ background: COLORS.bg, borderRadius: 8, padding: "10px 12px" }}>
                      <p style={{ margin: 0, fontSize: 10, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}>Races / Wins</p>
                      <p style={{ margin: "2px 0 0", fontSize: 15, fontWeight: 700, color: COLORS.text }}>{horse.races} / {horse.wins}</p>
                    </div>
                    <div style={{ background: COLORS.bg, borderRadius: 8, padding: "10px 12px" }}>
                      <p style={{ margin: 0, fontSize: 10, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}>Stall</p>
                      <p style={{ margin: "2px 0 0", fontSize: 15, fontWeight: 700, color: COLORS.text }}>{horse.stall || "—"}</p>
                    </div>
                  </div>

                  {(horse.trainer || horse.jockey) && (
                    <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: 12, marginBottom: 12 }}>
                      {horse.trainer && (
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <span style={{ fontSize: 12, color: COLORS.muted }}>Trainer</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.text }}>{horse.trainer}</span>
                        </div>
                      )}
                      {horse.jockey && (
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span style={{ fontSize: 12, color: COLORS.muted }}>Jockey</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.text }}>{horse.jockey}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {horse.last_race && (
                    <p style={{ margin: "0 0 12px", fontSize: 12, color: COLORS.muted }}>Last race: {horse.last_race}</p>
                  )}

                  {horse.notes && (
                    <p style={{ margin: "0 0 12px", fontSize: 12, color: COLORS.muted, fontStyle: "italic", background: COLORS.bg, padding: "8px 10px", borderRadius: 6 }}>{horse.notes}</p>
                  )}

                  <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                    <Btn variant="ghost" onClick={() => openEdit(horse)} style={{ padding: "6px 14px", fontSize: 12 }}>Edit</Btn>
                    <Btn variant="ghost" onClick={() => handleDelete(horse.id)} style={{ padding: "6px 14px", fontSize: 12, color: COLORS.danger, borderColor: COLORS.danger }}>Remove</Btn>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title={selectedHorse ? `Edit — ${selectedHorse.name}` : "Add New Horse"} onClose={() => setShowModal(false)}>
          <Input label="Horse Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Golden Wind" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Breed" value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })} placeholder="e.g. Thoroughbred" />
            <Input label="Colour" value={form.colour} onChange={(e) => setForm({ ...form, colour: e.target.value })} placeholder="e.g. Bay" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Age (years)" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            <Select label="Gender" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} options={GENDERS.map((g) => ({ value: g, label: g }))} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Trainer" value={form.trainer} onChange={(e) => setForm({ ...form, trainer: e.target.value })} />
            <Input label="Jockey" value={form.jockey} onChange={(e) => setForm({ ...form, jockey: e.target.value })} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <Input label="Stall" value={form.stall} onChange={(e) => setForm({ ...form, stall: e.target.value })} placeholder="e.g. A4" />
            <Input label="Total Races" type="number" value={form.races} onChange={(e) => setForm({ ...form, races: e.target.value })} />
            <Input label="Total Wins" type="number" value={form.wins} onChange={(e) => setForm({ ...form, wins: e.target.value })} />
          </div>
          <Input label="Last Race Date" type="date" value={form.last_race} onChange={(e) => setForm({ ...form, last_race: e.target.value })} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} options={HORSE_STATUSES.map((s) => ({ value: s, label: s }))} />
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: COLORS.text, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.6 }}>Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any additional notes..." rows={3}
              style={{ width: "100%", padding: "10px 14px", border: `1.5px solid ${COLORS.border}`, borderRadius: 8, fontSize: 14, color: COLORS.text, background: "#fafaf8", boxSizing: "border-box", outline: "none", resize: "vertical", fontFamily: "inherit" }} />
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={handleSave} disabled={saving}>{saving ? "Saving..." : selectedHorse ? "Update Horse" : "Add Horse"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

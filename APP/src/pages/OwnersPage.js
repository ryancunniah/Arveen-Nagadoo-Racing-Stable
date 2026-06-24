import React, { useState } from 'react';
import { COLORS } from '../constants';
import { Badge, Modal, Input, Select, Btn, PageHeader, TableCard, Th } from '../components/UI';
import { supabase } from '../supabase';

export default function OwnersPage({ data, refresh }) {
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const horseNames = (data.horses || []).map((h) => h.name);
  const [form, setForm] = useState({ name: "", email: "", phone: "", horse: horseNames[0] || "", shares: "", amount_per_share: "", total_paid: "", join_date: "" });

  const handleAdd = async () => {
    if (!form.name) return;
    setSaving(true);
    await supabase.from('owners').insert([{
      name: form.name, email: form.email, phone: form.phone, horse: form.horse,
      shares: Number(form.shares), amount_per_share: Number(form.amount_per_share),
      total_paid: Number(form.total_paid), join_date: form.join_date || null,
    }]);
    await refresh();
    setSaving(false);
    setShowModal(false);
    setForm({ name: "", email: "", phone: "", horse: horseNames[0] || "", shares: "", amount_per_share: "", total_paid: "", join_date: "" });
  };

  const handleDelete = async (id) => {
    await supabase.from('owners').delete().eq('id', id);
    await refresh();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <PageHeader title="Horse Owners" subtitle={`${data.owners.length} registered owners`} />
        <Btn onClick={() => setShowModal(true)}>+ Add Owner</Btn>
      </div>

      <TableCard>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Owner", "Horse", "Shares %", "Per Share (Rs)", "Total Paid (Rs)", "Join Date", ""].map((h) => (
                <Th key={h}>{h}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.owners.length === 0 && (
              <tr><td colSpan={7} style={{ padding: 28, textAlign: "center", color: COLORS.muted, fontSize: 14 }}>No owners yet. Add one to get started.</td></tr>
            )}
            {data.owners.map((o) => (
              <tr key={o.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "14px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: COLORS.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: COLORS.primary }}>
                      {o.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: COLORS.text }}>{o.name}</p>
                      <p style={{ margin: 0, fontSize: 12, color: COLORS.muted }}>{o.email}</p>
                    </div>
                  </div>
                </td>
                <td style={{ padding: "14px 16px" }}><Badge color="gold">{o.horse}</Badge></td>
                <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 700, color: COLORS.text }}>{o.shares}%</td>
                <td style={{ padding: "14px 16px", fontSize: 14, color: COLORS.text }}>{Number(o.amountPerShare).toLocaleString()}</td>
                <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 700, color: COLORS.success }}>{Number(o.totalPaid).toLocaleString()}</td>
                <td style={{ padding: "14px 16px", fontSize: 13, color: COLORS.muted }}>{o.joinDate}</td>
                <td style={{ padding: "14px 16px" }}>
                  <Btn variant="ghost" onClick={() => handleDelete(o.id)} style={{ padding: "6px 12px", fontSize: 12 }}>Remove</Btn>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

      {showModal && (
        <Modal title="Add New Owner" onClose={() => setShowModal(false)}>
          <Input label="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. John Smith" />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Select label="Horse" value={form.horse} onChange={(e) => setForm({ ...form, horse: e.target.value })} options={horseNames.length ? horseNames.map((h) => ({ value: h, label: h })) : [{ value: "", label: "Add a horse first" }]} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Share %" type="number" value={form.shares} onChange={(e) => setForm({ ...form, shares: e.target.value })} placeholder="e.g. 10" />
            <Input label="Amount per Share (Rs)" type="number" value={form.amount_per_share} onChange={(e) => setForm({ ...form, amount_per_share: e.target.value })} />
          </div>
          <Input label="Total Paid (Rs)" type="number" value={form.total_paid} onChange={(e) => setForm({ ...form, total_paid: e.target.value })} />
          <Input label="Join Date" type="date" value={form.join_date} onChange={(e) => setForm({ ...form, join_date: e.target.value })} />
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={handleAdd} disabled={saving}>{saving ? "Saving..." : "Save Owner"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

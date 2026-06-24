import React, { useState } from 'react';
import { COLORS, EXPENSE_CATEGORIES } from '../constants';
import { Badge, Modal, Input, Select, Btn, StatCard, PageHeader, TableCard } from '../components/UI';
import { supabase } from '../supabase';

const CAT_COLORS = { Keep: "gold", Vet: "red", Training: "blue", Other: "default" };

export default function ExpensesPage({ data, refresh }) {
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const horseNames = (data.horses || []).map((h) => h.name);
  const [form, setForm] = useState({ month: "", category: "Keep", description: "", amount: "", horse: horseNames[0] || "" });
  const [filterMonth, setFilterMonth] = useState("");

  const filtered = filterMonth ? data.expenses.filter((e) => e.month === filterMonth) : data.expenses;
  const total = filtered.reduce((s, e) => s + Number(e.amount), 0);

  const handleAdd = async () => {
    setSaving(true);
    await supabase.from('expenses').insert([{
      month: form.month, category: form.category,
      description: form.description, amount: Number(form.amount), horse: form.horse,
    }]);
    await refresh();
    setSaving(false);
    setShowModal(false);
    setForm({ month: "", category: "Keep", description: "", amount: "", horse: horseNames[0] || "" });
  };

  const handleDelete = async (id) => {
    await supabase.from('expenses').delete().eq('id', id);
    await refresh();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <PageHeader title="Expenses" subtitle="Monthly keeps, vet & training costs" />
        <div style={{ display: "flex", gap: 10 }}>
          <input type="month" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)}
            style={{ padding: "8px 12px", border: `1.5px solid ${COLORS.border}`, borderRadius: 8, fontSize: 13, background: "#fafaf8", color: COLORS.text }} />
          <Btn onClick={() => setShowModal(true)}>+ Add Expense</Btn>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 24 }}>
        {EXPENSE_CATEGORIES.map((cat) => {
          const amt = filtered.filter((e) => e.category === cat).reduce((s, e) => s + Number(e.amount), 0);
          return <StatCard key={cat} label={cat} value={`Rs ${amt.toLocaleString()}`} accent={cat === "Keep" ? COLORS.accent : cat === "Vet" ? COLORS.danger : COLORS.info} />;
        })}
      </div>

      <TableCard>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 20px", background: COLORS.primary, borderBottom: `2px solid ${COLORS.accent}` }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.6)" }}>{filtered.length} entries</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.accent }}>Total: Rs {total.toLocaleString()}</span>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Month", "Horse", "Category", "Description", "Amount (Rs)", ""].map((h) => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 0.5, borderBottom: `1px solid ${COLORS.border}`, background: COLORS.bg }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={6} style={{ padding: 28, textAlign: "center", color: COLORS.muted, fontSize: 14 }}>No expenses found.</td></tr>
            )}
            {filtered.map((e) => (
              <tr key={e.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "12px 16px", fontSize: 13, color: COLORS.muted }}>{e.month}</td>
                <td style={{ padding: "12px 16px" }}><Badge color="gold">{e.horse}</Badge></td>
                <td style={{ padding: "12px 16px" }}><Badge color={CAT_COLORS[e.category] || "default"}>{e.category}</Badge></td>
                <td style={{ padding: "12px 16px", fontSize: 14, color: COLORS.text }}>{e.description}</td>
                <td style={{ padding: "12px 16px", fontSize: 14, fontWeight: 700, color: COLORS.danger }}>Rs {Number(e.amount).toLocaleString()}</td>
                <td style={{ padding: "12px 16px" }}>
                  <Btn variant="ghost" onClick={() => handleDelete(e.id)} style={{ padding: "6px 12px", fontSize: 12 }}>Delete</Btn>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

      {showModal && (
        <Modal title="Add Expense" onClose={() => setShowModal(false)}>
          <Input label="Month" type="month" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} />
          <Select label="Horse" value={form.horse} onChange={(e) => setForm({ ...form, horse: e.target.value })} options={horseNames.length ? horseNames.map((h) => ({ value: h, label: h })) : [{ value: "", label: "Add a horse first" }]} />
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} options={EXPENSE_CATEGORIES.map((c) => ({ value: c, label: c }))} />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Amount (Rs)" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={handleAdd} disabled={saving}>{saving ? "Saving..." : "Save"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

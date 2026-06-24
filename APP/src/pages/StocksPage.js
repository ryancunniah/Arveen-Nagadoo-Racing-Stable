import React, { useState } from 'react';
import { COLORS, STOCK_CATEGORIES } from '../constants';
import { Badge, Modal, Input, Select, Btn, PageHeader, TableCard, Th } from '../components/UI';
import { supabase } from '../supabase';

export default function StocksPage({ data, refresh }) {
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ item: "", category: "Feed", quantity: "", unit: "", unit_cost: "", reorder_level: "" });

  const handleAdd = async () => {
    if (!form.item) return;
    setSaving(true);
    await supabase.from('stocks').insert([{
      item: form.item, category: form.category,
      quantity: Number(form.quantity), unit: form.unit,
      unit_cost: Number(form.unit_cost), reorder_level: Number(form.reorder_level),
    }]);
    await refresh();
    setSaving(false);
    setShowModal(false);
    setForm({ item: "", category: "Feed", quantity: "", unit: "", unit_cost: "", reorder_level: "" });
  };

  const handleDelete = async (id) => {
    await supabase.from('stocks').delete().eq('id', id);
    await refresh();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <PageHeader title="Stock & Supplies" subtitle="Food inventory and equipment tracking" />
        <Btn onClick={() => setShowModal(true)}>+ Add Item</Btn>
      </div>

      <TableCard>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Item", "Category", "Quantity", "Unit Cost (Rs)", "Total Value (Rs)", "Status", ""].map((h) => (
                <Th key={h}>{h}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.stocks.length === 0 && (
              <tr><td colSpan={7} style={{ padding: 28, textAlign: "center", color: COLORS.muted, fontSize: 14 }}>No stock items yet.</td></tr>
            )}
            {data.stocks.map((s) => {
              const isLow = Number(s.quantity) <= Number(s.reorderLevel);
              return (
                <tr key={s.id} style={{ borderBottom: `1px solid ${COLORS.border}`, background: isLow ? "#fff8f0" : "transparent" }}>
                  <td style={{ padding: "14px 16px" }}>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: COLORS.text }}>{s.item}</p>
                    <p style={{ margin: 0, fontSize: 12, color: COLORS.muted }}>Reorder at: {s.reorderLevel} {s.unit}</p>
                  </td>
                  <td style={{ padding: "14px 16px" }}><Badge>{s.category}</Badge></td>
                  <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 700, color: isLow ? COLORS.danger : COLORS.text }}>{s.quantity} {s.unit}</td>
                  <td style={{ padding: "14px 16px", fontSize: 14, color: COLORS.text }}>{Number(s.unitCost).toLocaleString()}</td>
                  <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 700, color: COLORS.success }}>{(Number(s.quantity) * Number(s.unitCost)).toLocaleString()}</td>
                  <td style={{ padding: "14px 16px" }}><Badge color={isLow ? "red" : "green"}>{isLow ? "Low Stock" : "OK"}</Badge></td>
                  <td style={{ padding: "14px 16px" }}>
                    <Btn variant="ghost" onClick={() => handleDelete(s.id)} style={{ padding: "6px 12px", fontSize: 12 }}>Remove</Btn>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableCard>

      {showModal && (
        <Modal title="Add Stock Item" onClose={() => setShowModal(false)}>
          <Input label="Item Name *" value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} />
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} options={STOCK_CATEGORIES.map((c) => ({ value: c, label: c }))} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Quantity" type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            <Input label="Unit (e.g. kg, bales)" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Unit Cost (Rs)" type="number" value={form.unit_cost} onChange={(e) => setForm({ ...form, unit_cost: e.target.value })} />
            <Input label="Reorder Level" type="number" value={form.reorder_level} onChange={(e) => setForm({ ...form, reorder_level: e.target.value })} />
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={handleAdd} disabled={saving}>{saving ? "Saving..." : "Save"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

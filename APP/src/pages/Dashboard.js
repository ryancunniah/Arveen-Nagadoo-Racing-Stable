import React from 'react';
import { COLORS } from '../constants';
import { StatCard, Badge, PageHeader } from '../components/UI';

export default function Dashboard({ data }) {
  const totalOwners = data.owners.length;
  const totalInvestment = data.owners.reduce((s, o) => s + Number(o.totalPaid), 0);
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthExpenses = data.expenses.filter((e) => e.month === currentMonth).reduce((s, e) => s + Number(e.amount), 0);
  const lowStock = data.stocks.filter((s) => Number(s.quantity) <= Number(s.reorderLevel)).length;
  const horses = data.horses || [];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Overview of your stable operations" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 32 }}>
        <StatCard label="Total Horses" value={horses.length} sub="in stable" accent={COLORS.accent} />
        <StatCard label="Total Owners" value={totalOwners} sub="across all horses" accent={COLORS.primary} />
        <StatCard label="Total Investment" value={`Rs ${(totalInvestment / 1000).toFixed(0)}K`} sub="cumulative" accent={COLORS.success} />
        <StatCard label="This Month Expenses" value={`Rs ${(monthExpenses / 1000).toFixed(1)}K`} sub={currentMonth} accent={COLORS.info} />
        <StatCard label="Low Stock Alerts" value={lowStock} sub="items need reorder" accent={lowStock > 0 ? COLORS.danger : COLORS.success} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Horse Summary */}
        <div style={{ background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
          <div style={{ background: COLORS.primary, padding: "14px 20px", display: "flex", alignItems: "center", gap: 8, borderBottom: `2px solid ${COLORS.accent}` }}>
            <span style={{ fontSize: 16 }}>🐴</span>
            <h4 style={{ margin: 0, fontFamily: "'Playfair Display', serif", color: COLORS.accent, fontSize: 15 }}>Horse Summary</h4>
          </div>
          <div style={{ padding: "8px 20px" }}>
            {horses.length === 0 && <p style={{ color: COLORS.muted, fontSize: 13, padding: "16px 0" }}>No horses registered yet.</p>}
            {horses.map((horse) => {
              const ownersCount = data.owners.filter((o) => o.horse === horse.name).length;
              const totalShares = data.owners.filter((o) => o.horse === horse.name).reduce((s, o) => s + Number(o.shares), 0);
              const statusColors = { Active: "green", Injured: "red", Retired: "default", Training: "blue" };
              return (
                <div key={horse.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: COLORS.primary, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, border: `2px solid ${COLORS.accent}` }}>🐴</div>
                    <div>
                      <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: COLORS.text }}>{horse.name}</p>
                      <p style={{ margin: 0, fontSize: 12, color: COLORS.muted }}>
                        {[horse.colour, horse.breed].filter(Boolean).join(" · ")}
                        {ownersCount > 0 ? ` · ${ownersCount} owner(s)` : ""}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {totalShares > 0 && <Badge color="gold">{totalShares}%</Badge>}
                    <Badge color={statusColors[horse.status] || "default"}>{horse.status || "Active"}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Check-ins */}
        <div style={{ background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
          <div style={{ background: COLORS.primary, padding: "14px 20px", display: "flex", alignItems: "center", gap: 8, borderBottom: `2px solid ${COLORS.accent}` }}>
            <span style={{ fontSize: 16 }}>🏁</span>
            <h4 style={{ margin: 0, fontFamily: "'Playfair Display', serif", color: COLORS.accent, fontSize: 15 }}>Recent Check-ins</h4>
          </div>
          <div style={{ padding: "8px 20px" }}>
            {data.checkins.length === 0 && <p style={{ color: COLORS.muted, fontSize: 13, padding: "16px 0" }}>No check-ins yet.</p>}
            {data.checkins.slice(0, 5).map((c) => (
              <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                <div>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: COLORS.text }}>{c.name}</p>
                  <p style={{ margin: 0, fontSize: 12, color: COLORS.muted }}>{c.horse} · {c.date}</p>
                </div>
                <Badge color={c.relation === "Owner" ? "black" : "default"}>{c.relation}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

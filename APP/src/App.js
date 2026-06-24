import React, { useState, useEffect } from 'react';
import { COLORS } from './constants';
import { supabase } from './supabase';

import LoginPage from './pages/LoginPage';
import PublicCheckin from './pages/PublicCheckin';
import Dashboard from './pages/Dashboard';
import OwnersPage from './pages/OwnersPage';
import ExpensesPage from './pages/ExpensesPage';
import StocksPage from './pages/StocksPage';
import CheckinsPage from './pages/CheckinsPage';
import HorsesPage from './pages/HorsesPage';
import UsersPage from './pages/UsersPage';

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard",           icon: "📊" },
  { id: "horses",    label: "Horses",               icon: "🐴" },
  { id: "owners",    label: "Owners",               icon: "👤" },
  { id: "expenses",  label: "Expenses",             icon: "💰" },
  { id: "stocks",    label: "Stocks",               icon: "📦" },
  { id: "checkins",  label: "Race Day Check-ins",   icon: "🏁" },
  { id: "users",     label: "User Management",      icon: "🔐" },
];

export default function App() {
  const [user, setUser]           = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activePage, setActivePage]   = useState("dashboard");
  const [data, setData] = useState({ horses: [], owners: [], expenses: [], stocks: [], checkins: [] });
  const [loading, setLoading] = useState(false);

  const urlParams = new URLSearchParams(window.location.search);
  const pageParam = urlParams.get("page");

  // ── Restore session on page reload ──
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    const [horses, owners, expenses, stocks, checkins] = await Promise.all([
      supabase.from('horses').select('*').order('created_at', { ascending: false }),
      supabase.from('owners').select('*').order('created_at', { ascending: false }),
      supabase.from('expenses').select('*').order('created_at', { ascending: false }),
      supabase.from('stocks').select('*').order('created_at', { ascending: false }),
      supabase.from('checkins').select('*').order('created_at', { ascending: false }),
    ]);
    setData({
      horses: horses.data || [],
      owners: (owners.data || []).map(o => ({
        ...o,
        amountPerShare: o.amount_per_share,
        totalPaid:      o.total_paid,
        joinDate:       o.join_date,
      })),
      expenses: expenses.data || [],
      stocks: (stocks.data || []).map(s => ({
        ...s,
        unitCost:     s.unit_cost,
        reorderLevel: s.reorder_level,
      })),
      checkins: (checkins.data || []).map(c => ({
        ...c,
        raceEvent: c.race_event,
      })),
    });
    setLoading(false);
  };

  useEffect(() => { if (user) fetchAll(); }, [user]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setData({ horses: [], owners: [], expenses: [], stocks: [], checkins: [] });
  };

  // ── Public check-in (no login needed) ──
  if (pageParam === "checkin") return <PublicCheckin />;

  // ── Still checking session ──
  if (authLoading) {
    return (
      <div style={{ minHeight: "100vh", background: COLORS.primary, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
        <img src="/logo.jpg" alt="Loading" style={{ width: 90, height: 90, borderRadius: "50%", border: `3px solid ${COLORS.accent}` }} />
        <p style={{ color: COLORS.muted, fontSize: 14 }}>Loading…</p>
      </div>
    );
  }

  // ── Not logged in ──
  if (!user) return <LoginPage onLogin={(u) => setUser(u)} />;

  const pages = {
    dashboard: <Dashboard data={data} />,
    horses:    <HorsesPage data={data} refresh={fetchAll} />,
    owners:    <OwnersPage data={data} refresh={fetchAll} />,
    expenses:  <ExpensesPage data={data} refresh={fetchAll} />,
    stocks:    <StocksPage data={data} refresh={fetchAll} />,
    checkins:  <CheckinsPage data={data} />,
    users:     <UsersPage />,
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: COLORS.bg }}>

      {/* ── Sidebar ── */}
      <div style={{
        width: 250, background: COLORS.primary,
        display: "flex", flexDirection: "column",
        position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 100,
        borderRight: `3px solid ${COLORS.accent}`,
      }}>
        {/* Logo */}
        <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid rgba(245,200,0,0.2)", textAlign: "center" }}>
          <img src="/logo.jpg" alt="Arveen Nagadoo Racing" style={{ width: 110, height: 110, borderRadius: "50%", border: `3px solid ${COLORS.accent}`, objectFit: "cover" }} />
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "14px 10px", overflowY: "auto" }}>
          {NAV_ITEMS.map((item) => (
            <button key={item.id} onClick={() => setActivePage(item.id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: "11px 14px", borderRadius: 8, border: "none", cursor: "pointer",
              marginBottom: 3, textAlign: "left",
              background: activePage === item.id ? COLORS.accent : "transparent",
              color: activePage === item.id ? COLORS.primary : "rgba(255,255,255,0.65)",
              fontSize: 13, fontWeight: activePage === item.id ? 700 : 400,
            }}>
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* User + sign out */}
        <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(245,200,0,0.2)" }}>
          <p style={{ margin: "0 0 8px", fontSize: 11, color: "rgba(255,255,255,0.35)", wordBreak: "break-all" }}>
            Signed in as:<br />
            <span style={{ color: COLORS.accent, fontWeight: 600 }}>{user.email}</span>
          </p>
          <button onClick={handleSignOut} style={{ width: "100%", padding: "10px 14px", background: "transparent", border: "1px solid rgba(245,200,0,0.3)", borderRadius: 8, color: "rgba(255,255,255,0.4)", fontSize: 12, cursor: "pointer" }}>
            Sign Out
          </button>
        </div>
      </div>

      {/* ── Main ── */}
      <div style={{ marginLeft: 250, flex: 1, padding: "40px" }}>
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: 16 }}>
            <img src="/logo.jpg" alt="Loading" style={{ width: 90, height: 90, borderRadius: "50%", border: `3px solid ${COLORS.accent}` }} />
            <p style={{ color: COLORS.muted, fontSize: 14 }}>Loading stable data…</p>
          </div>
        ) : pages[activePage]}
      </div>
    </div>
  );
}

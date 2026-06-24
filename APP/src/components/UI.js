import React from 'react';
import { COLORS } from '../constants';

export function Badge({ children, color = "default" }) {
  const colors = {
    default: { bg: "#f0f0e8", text: "#555555" },
    gold: { bg: "#FFF3B0", text: "#7a5f00" },
    green: { bg: "#d4f0e0", text: "#1a5a35" },
    red: { bg: "#fde0e0", text: "#8a1a1a" },
    blue: { bg: "#d8eaf8", text: "#0f3d7a" },
    yellow: { bg: COLORS.accent, text: COLORS.primary },
    black: { bg: COLORS.primary, text: COLORS.accent },
  };
  const c = colors[color] || colors.default;
  return (
    <span style={{
      background: c.bg, color: c.text,
      fontSize: 11, fontWeight: 700,
      padding: "3px 10px", borderRadius: 20, letterSpacing: 0.3,
    }}>
      {children}
    </span>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "rgba(0,0,0,0.75)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div style={{
        background: COLORS.card, borderRadius: 16, padding: 32,
        width: "100%", maxWidth: 520, maxHeight: "85vh", overflowY: "auto",
        boxShadow: "0 24px 64px rgba(0,0,0,0.4)",
        border: `2px solid ${COLORS.accent}`,
      }}>
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          marginBottom: 24, paddingBottom: 16,
          borderBottom: `2px solid ${COLORS.accent}`,
        }}>
          <h3 style={{ margin: 0, fontSize: 18, color: COLORS.text, fontFamily: "'Playfair Display', serif", fontWeight: 700 }}>
            {title}
          </h3>
          <button onClick={onClose} style={{
            background: COLORS.accent, border: "none", fontSize: 16,
            cursor: "pointer", color: COLORS.primary,
            width: 28, height: 28, borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700,
          }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Input({ label, style = {}, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{
          display: "block", fontSize: 11, fontWeight: 700,
          color: COLORS.text, marginBottom: 6,
          textTransform: "uppercase", letterSpacing: 0.6,
        }}>
          {label}
        </label>
      )}
      <input {...props} style={{
        width: "100%", padding: "10px 14px",
        border: `1.5px solid ${COLORS.border}`,
        borderRadius: 8, fontSize: 14,
        color: COLORS.text, background: "#fafaf8",
        boxSizing: "border-box", outline: "none",
        fontFamily: "inherit",
        ...style,
      }} />
    </div>
  );
}

export function Select({ label, options, style = {}, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{
          display: "block", fontSize: 11, fontWeight: 700,
          color: COLORS.text, marginBottom: 6,
          textTransform: "uppercase", letterSpacing: 0.6,
        }}>
          {label}
        </label>
      )}
      <select {...props} style={{
        width: "100%", padding: "10px 14px",
        border: `1.5px solid ${COLORS.border}`,
        borderRadius: 8, fontSize: 14,
        color: COLORS.text, background: "#fafaf8",
        boxSizing: "border-box", outline: "none",
        fontFamily: "inherit",
        ...style,
      }}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function Btn({ children, onClick, variant = "primary", style = {}, disabled = false }) {
  const styles = {
    primary: { background: COLORS.accent, color: COLORS.primary, border: "none", fontWeight: 700 },
    secondary: { background: "transparent", color: COLORS.accent, border: `2px solid ${COLORS.accent}` },
    danger: { background: COLORS.danger, color: "#fff", border: "none" },
    ghost: { background: "transparent", color: COLORS.muted, border: `1px solid ${COLORS.border}` },
    dark: { background: COLORS.primary, color: COLORS.accent, border: `1px solid ${COLORS.accent}`, fontWeight: 700 },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      ...styles[variant],
      padding: "9px 20px", borderRadius: 8,
      fontSize: 13, fontWeight: 600,
      cursor: disabled ? "not-allowed" : "pointer",
      letterSpacing: 0.3,
      opacity: disabled ? 0.6 : 1,
      fontFamily: "inherit",
      ...style,
    }}>
      {children}
    </button>
  );
}

export function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: COLORS.card,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 12, padding: "20px 24px",
      borderLeft: `4px solid ${accent || COLORS.accent}`,
      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    }}>
      <p style={{ margin: 0, fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 0.8, fontWeight: 700 }}>{label}</p>
      <p style={{ margin: "6px 0 4px", fontSize: 26, fontWeight: 700, color: COLORS.text, fontFamily: "'Playfair Display', serif" }}>{value}</p>
      {sub && <p style={{ margin: 0, fontSize: 12, color: COLORS.muted }}>{sub}</p>}
    </div>
  );
}

export function PageHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 28, display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ width: 4, height: 44, background: COLORS.accent, borderRadius: 2, flexShrink: 0 }} />
      <div>
        <h2 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 28, color: COLORS.text }}>{title}</h2>
        {subtitle && <p style={{ margin: "3px 0 0", color: COLORS.muted, fontSize: 14 }}>{subtitle}</p>}
      </div>
    </div>
  );
}

export function TableCard({ children }) {
  return (
    <div style={{
      background: COLORS.card,
      borderRadius: 12,
      border: `1px solid ${COLORS.border}`,
      overflow: "hidden",
      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    }}>
      {children}
    </div>
  );
}

export function Th({ children }) {
  return (
    <th style={{
      padding: "12px 16px", textAlign: "left",
      fontSize: 11, fontWeight: 700, color: COLORS.white,
      textTransform: "uppercase", letterSpacing: 0.6,
      background: COLORS.primary,
      borderBottom: `2px solid ${COLORS.accent}`,
    }}>
      {children}
    </th>
  );
}

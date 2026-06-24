import React, { useState } from 'react';
import { COLORS } from '../constants';
import { Badge, Btn, PageHeader, TableCard, Th } from '../components/UI';

export default function CheckinsPage({ data }) {
  const [copied, setCopied] = useState(false);
  const publicLink = `${window.location.origin}${window.location.pathname}?page=checkin`;

  const copyLink = () => {
    navigator.clipboard.writeText(publicLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div>
      <PageHeader title="Race Day Check-ins" subtitle="Owner's box visitor log" />

      <div style={{
        background: COLORS.primary,
        borderRadius: 12, padding: 24, marginBottom: 24,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        border: `1px solid rgba(245,200,0,0.25)`,
      }}>
        <div>
          <p style={{ margin: 0, fontSize: 12, color: COLORS.accent, textTransform: "uppercase", letterSpacing: 0.8, fontWeight: 700 }}>
            Public Check-in Link
          </p>
          <p style={{ margin: "6px 0 8px", fontSize: 14, color: "rgba(255,255,255,0.9)", fontFamily: "monospace" }}>
            {publicLink}
          </p>
          <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.45)" }}>
            Share this link or display a QR code for race day guests
          </p>
        </div>
        <Btn
          onClick={copyLink}
          style={{ background: copied ? COLORS.success : COLORS.accent, color: copied ? "#fff" : COLORS.primary }}
        >
          {copied ? "✓ Copied!" : "Copy Link"}
        </Btn>
      </div>

      <TableCard>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Guest", "Contact", "Horse", "Relation", "Event", "Date & Time"].map((h) => (
                <Th key={h}>{h}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.checkins.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: 28, textAlign: "center", color: COLORS.muted, fontSize: 14 }}>
                  No check-ins yet. Share the link above on race day.
                </td>
              </tr>
            )}
            {data.checkins.map((c) => (
              <tr key={c.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "14px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: "50%",
                      background: COLORS.accent, display: "flex",
                      alignItems: "center", justifyContent: "center",
                      fontSize: 12, fontWeight: 700, color: COLORS.primary,
                    }}>
                      {c.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: COLORS.text }}>{c.name}</p>
                  </div>
                </td>
                <td style={{ padding: "14px 16px" }}>
                  <p style={{ margin: 0, fontSize: 13, color: COLORS.muted }}>{c.email}</p>
                  <p style={{ margin: 0, fontSize: 13, color: COLORS.muted }}>{c.phone}</p>
                </td>
                <td style={{ padding: "14px 16px" }}><Badge color="gold">{c.horse}</Badge></td>
                <td style={{ padding: "14px 16px" }}><Badge color={c.relation === "Owner" ? "black" : "default"}>{c.relation}</Badge></td>
                <td style={{ padding: "14px 16px", fontSize: 13, color: COLORS.text }}>{c.raceEvent}</td>
                <td style={{ padding: "14px 16px", fontSize: 13, color: COLORS.muted }}>{c.date} · {c.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>
    </div>
  );
}

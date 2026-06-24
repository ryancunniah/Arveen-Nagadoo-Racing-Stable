import React, { useState, useEffect } from 'react';
import { COLORS } from '../constants';
import { Modal, Input, Btn, PageHeader, TableCard, Th, Badge } from '../components/UI';
import { supabaseAdmin } from '../supabase';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ email: "", password: "", confirmPassword: "" });

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await supabaseAdmin.auth.admin.listUsers();
    if (!error && data) {
      setUsers(data.users || []);
    }
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async () => {
    setError("");
    setSuccess("");

    if (!form.email || !form.password) {
      setError("Email and password are required.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSaving(true);
    const { error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: form.email,
      password: form.password,
      email_confirm: true,
    });
    setSaving(false);

    if (createError) {
      setError(createError.message);
    } else {
      setSuccess(`User ${form.email} created successfully!`);
      setForm({ email: "", password: "", confirmPassword: "" });
      setShowModal(false);
      await fetchUsers();
    }
  };

  const handleDelete = async (userId, email) => {
    if (!window.confirm(`Remove user ${email}? They will no longer be able to log in.`)) return;
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (error) {
      alert("Error: " + error.message);
    } else {
      await fetchUsers();
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <PageHeader title="User Management" subtitle="Admin accounts that can log in to this portal" />
        <Btn onClick={() => { setError(""); setSuccess(""); setShowModal(true); }}>+ Add User</Btn>
      </div>

      {success && (
        <div style={{ background: "rgba(45,122,79,0.12)", border: "1px solid rgba(45,122,79,0.4)", borderRadius: 10, padding: "12px 16px", marginBottom: 20, fontSize: 14, color: COLORS.success }}>
          ✓ {success}
        </div>
      )}

      <TableCard>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Email", "Created", "Last Sign In", "Status", ""].map((h) => (
                <Th key={h}>{h}</Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5} style={{ padding: 28, textAlign: "center", color: COLORS.muted, fontSize: 14 }}>Loading users…</td></tr>
            )}
            {!loading && users.length === 0 && (
              <tr><td colSpan={5} style={{ padding: 28, textAlign: "center", color: COLORS.muted, fontSize: 14 }}>No users found.</td></tr>
            )}
            {users.map((u) => (
              <tr key={u.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "14px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: COLORS.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: COLORS.primary }}>
                      {u.email ? u.email[0].toUpperCase() : "?"}
                    </div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: COLORS.text }}>{u.email}</p>
                  </div>
                </td>
                <td style={{ padding: "14px 16px", fontSize: 13, color: COLORS.muted }}>
                  {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                </td>
                <td style={{ padding: "14px 16px", fontSize: 13, color: COLORS.muted }}>
                  {u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleDateString() : "Never"}
                </td>
                <td style={{ padding: "14px 16px" }}>
                  <Badge color={u.confirmed_at ? "green" : "default"}>
                    {u.confirmed_at ? "Active" : "Pending"}
                  </Badge>
                </td>
                <td style={{ padding: "14px 16px" }}>
                  <Btn
                    variant="ghost"
                    onClick={() => handleDelete(u.id, u.email)}
                    style={{ padding: "6px 12px", fontSize: 12, color: COLORS.danger, borderColor: COLORS.danger }}
                  >
                    Remove
                  </Btn>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableCard>

      {showModal && (
        <Modal title="Create New User" onClose={() => setShowModal(false)}>
          <p style={{ margin: "0 0 20px", fontSize: 13, color: COLORS.muted }}>
            This user will be able to log in to the admin portal with the credentials below.
          </p>

          {error && (
            <div style={{ background: "rgba(184,50,50,0.1)", border: "1px solid rgba(184,50,50,0.3)", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: COLORS.danger }}>
              {error}
            </div>
          )}

          <Input label="Email *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="user@email.com" />
          <Input label="Password *" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min. 6 characters" />
          <Input label="Confirm Password *" type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Repeat password" />

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={handleCreate} disabled={saving}>{saving ? "Creating..." : "Create User"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
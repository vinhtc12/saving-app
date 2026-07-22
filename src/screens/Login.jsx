import { useState } from "react";
import { signIn } from "../lib/db";
import { inputStyle, primaryBtn } from "../components/ui";

export default function Login({ configOk }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      setError(err.message === "Invalid login credentials" ? "Sai email hoặc mật khẩu." : err.message || "Đăng nhập thất bại.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#0F5D4A", display: "flex",
      alignItems: "center", justifyContent: "center",
      fontFamily: "system-ui, -apple-system, sans-serif", padding: 20,
    }}>
      <div style={{ width: "100%", maxWidth: 340, textAlign: "center" }}>
        <div style={{ fontSize: 12, letterSpacing: 2, color: "rgba(255,255,255,.7)", fontWeight: 600 }}>SỔ TIẾT KIỆM</div>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 30, color: "#fff", margin: "8px 0 4px" }}>📒</div>
        <div style={{ color: "rgba(255,255,255,.85)", fontSize: 14, marginBottom: 24, lineHeight: 1.5 }}>
          Quản lý sổ tiết kiệm theo nguồn tiền,
          <br />đáo hạn có lịch sử, đồng bộ mọi thiết bị.
        </div>

        {configOk ? (
          <form onSubmit={submit} style={{ background: "#fff", borderRadius: 14, padding: 18, textAlign: "left" }}>
            <input
              type="email"
              autoComplete="username"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ ...inputStyle, marginBottom: 10 }}
              required
            />
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ ...inputStyle, marginBottom: 12 }}
              required
            />
            {error && (
              <div style={{ fontSize: 13, color: "#B4452F", background: "#FBEAE6", borderRadius: 10, padding: "8px 12px", marginBottom: 12 }}>
                {error}
              </div>
            )}
            <button type="submit" disabled={busy} style={primaryBtn(!busy)}>
              {busy ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </form>
        ) : (
          <div style={{ background: "#fff", borderRadius: 14, padding: 18, textAlign: "left", fontSize: 13.5, color: "#43554F", lineHeight: 1.6 }}>
            <b>Chưa cấu hình Supabase.</b>
            <br />Tạo file <code>.env</code> từ <code>.env.example</code> và điền
            <code> VITE_SUPABASE_URL</code>, <code>VITE_SUPABASE_ANON_KEY</code>,
            sau đó chạy lại <code>npm run dev</code>. Xem hướng dẫn trong README.md.
          </div>
        )}
      </div>
    </div>
  );
}

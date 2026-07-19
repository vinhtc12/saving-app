import { signInWithGoogle } from "../lib/db";

export default function Login({ configOk }) {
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
          <button
            onClick={signInWithGoogle}
            style={{
              width: "100%", padding: "13px 0", borderRadius: 12, border: "none",
              background: "#fff", color: "#14231E", fontSize: 15.5, fontWeight: 600,
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
              <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.7l6.2 5.2C41.4 35.4 44 30.1 44 24c0-1.3-.1-2.6-.4-3.9z"/>
            </svg>
            Đăng nhập với Google
          </button>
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

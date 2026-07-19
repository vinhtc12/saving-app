import { useState } from "react";
import { today } from "../lib/helpers";
import { signOut } from "../lib/db";
import { Sheet, inputStyle, primaryBtn } from "./ui";

export default function SettingsSheet({ user, deposits, onClose }) {
  const [msg, setMsg] = useState("");
  const exportJson = JSON.stringify({ exportedAt: today(), deposits }, null, 2);

  const downloadExport = () => {
    const blob = new Blob([exportJson], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `so-tiet-kiem-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg("Đã tải file sao lưu.");
  };

  return (
    <Sheet title="Cài đặt" onClose={onClose}>
      <div style={{ background: "#fff", border: "1px solid #E0E7E3", borderRadius: 12, padding: "12px 14px", marginBottom: 18, display: "flex", alignItems: "center", gap: 12 }}>
        {user?.user_metadata?.avatar_url && (
          <img src={user.user_metadata.avatar_url} alt="" style={{ width: 38, height: 38, borderRadius: 99 }} referrerPolicy="no-referrer" />
        )}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 14.5, color: "#14231E" }}>
            {user?.user_metadata?.full_name || "Tài khoản Google"}
          </div>
          <div style={{ fontSize: 12.5, color: "#8A9A94", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {user?.email}
          </div>
        </div>
      </div>

      <div style={{ fontSize: 12, fontWeight: 600, color: "#5C6E68", letterSpacing: 0.3, marginBottom: 8 }}>SAO LƯU DỮ LIỆU</div>
      <div style={{ fontSize: 13, color: "#5C6E68", marginBottom: 10, lineHeight: 1.5 }}>
        Dữ liệu đã tự động đồng bộ qua Supabase trên mọi thiết bị đăng nhập cùng tài khoản Google.
        Nút dưới đây để tải thêm một bản .json dự phòng.
      </div>
      <textarea
        readOnly
        value={exportJson}
        style={{ ...inputStyle, height: 80, fontSize: 12, fontFamily: "monospace", resize: "none", marginBottom: 8 }}
      />
      <button onClick={downloadExport} style={{ ...primaryBtn(), marginBottom: 20 }}>
        Tải file sao lưu .json
      </button>

      {msg && (
        <div style={{ fontSize: 13, color: "#0F5D4A", background: "#E3EFEA", borderRadius: 10, padding: "8px 12px", marginBottom: 14 }}>{msg}</div>
      )}

      <button
        onClick={async () => { await signOut(); onClose(); }}
        style={{ width: "100%", padding: "12px 0", borderRadius: 12, border: "1px solid #E0C4BC", background: "#fff", color: "#B4452F", fontWeight: 600, fontSize: 15, cursor: "pointer" }}
      >
        Đăng xuất
      </button>
    </Sheet>
  );
}

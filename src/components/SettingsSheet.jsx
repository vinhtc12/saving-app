import { useState } from "react";
import { today } from "../lib/helpers";
import { signOut } from "../lib/db";
import { Sheet, inputStyle, primaryBtn } from "./ui";

export default function SettingsSheet({ user, deposits, busy, onImport, onClose }) {
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const exportJson = JSON.stringify({ exportedAt: today(), deposits }, null, 2);

  const downloadExport = () => {
    const blob = new Blob([exportJson], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `so-tiet-kiem-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg("Đã tải file sao lưu.");
    setErr("");
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setMsg("");
    setErr("");
    try {
      const parsed = JSON.parse(await file.text());
      const deps = Array.isArray(parsed) ? parsed : parsed.deposits;
      if (!Array.isArray(deps)) throw new Error("File không đúng định dạng sao lưu.");
      if (!window.confirm(`Nạp lại ${deps.length} sổ từ file? Các sổ trùng id sẽ bị ghi đè.`)) return;
      await onImport(deps);
      setMsg(`Đã nạp lại ${deps.length} sổ từ file.`);
    } catch (e2) {
      setErr("Nạp file thất bại: " + (e2.message || e2));
    }
  };

  return (
    <Sheet title="Cài đặt" onClose={onClose}>
      <div style={{ background: "#fff", border: "1px solid #E0E7E3", borderRadius: 12, padding: "12px 14px", marginBottom: 18 }}>
        <div style={{ fontWeight: 600, fontSize: 14.5, color: "#14231E" }}>Đã đăng nhập</div>
        <div style={{ fontSize: 12.5, color: "#8A9A94", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {user?.email}
        </div>
      </div>

      <div style={{ fontSize: 12, fontWeight: 600, color: "#5C6E68", letterSpacing: 0.3, marginBottom: 8 }}>SAO LƯU DỮ LIỆU</div>
      <div style={{ fontSize: 13, color: "#5C6E68", marginBottom: 10, lineHeight: 1.5 }}>
        Dữ liệu đã tự động đồng bộ qua Supabase trên mọi thiết bị đăng nhập cùng tài khoản Google — Google chỉ dùng để đăng nhập, không lưu trữ dữ liệu.
        Nên tải một bản .json dự phòng định kỳ; nếu Supabase gặp sự cố mất dữ liệu, dùng file này để nạp lại.
      </div>
      <textarea
        readOnly
        value={exportJson}
        style={{ ...inputStyle, height: 80, fontSize: 12, fontFamily: "monospace", resize: "none", marginBottom: 8 }}
      />
      <button onClick={downloadExport} style={{ ...primaryBtn(), marginBottom: 10 }}>
        Tải file sao lưu .json
      </button>

      <label
        style={{
          display: "block", width: "100%", boxSizing: "border-box", textAlign: "center",
          padding: "12px 0", borderRadius: 12, border: "1px solid #C7D3CD", background: "#fff",
          color: "#0F5D4A", fontWeight: 600, fontSize: 15, cursor: busy ? "default" : "pointer",
          opacity: busy ? 0.6 : 1, marginBottom: 20,
        }}
      >
        Nạp lại từ file .json
        <input type="file" accept="application/json" onChange={handleImportFile} disabled={busy} style={{ display: "none" }} />
      </label>

      {msg && (
        <div style={{ fontSize: 13, color: "#0F5D4A", background: "#E3EFEA", borderRadius: 10, padding: "8px 12px", marginBottom: 14 }}>{msg}</div>
      )}
      {err && (
        <div style={{ fontSize: 13, color: "#B4452F", background: "#FBEAE6", borderRadius: 10, padding: "8px 12px", marginBottom: 14 }}>{err}</div>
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

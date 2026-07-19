import { ownerById, fmtVND, parseAmount } from "../lib/helpers";

export const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "11px 12px",
  fontSize: 16,
  border: "1px solid #D5DDD9",
  borderRadius: 10,
  background: "#fff",
  color: "#14231E",
  outline: "none",
};

export const primaryBtn = (enabled = true) => ({
  width: "100%",
  padding: "13px 0",
  borderRadius: 12,
  border: "none",
  background: enabled ? "#0F5D4A" : "#B9C6C1",
  color: "#fff",
  fontSize: 16,
  fontWeight: 600,
  cursor: enabled ? "pointer" : "default",
});

export function SplitBar({ allocations, height = 6 }) {
  const total = allocations.reduce((s, a) => s + a.amount, 0) || 1;
  return (
    <div style={{ display: "flex", height, borderRadius: 99, overflow: "hidden", background: "#EEE" }}>
      {allocations
        .filter((a) => a.amount > 0)
        .map((a) => (
          <div
            key={a.owner}
            style={{ width: `${(a.amount / total) * 100}%`, background: ownerById(a.owner).color }}
          />
        ))}
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: "#5C6E68", marginBottom: 5, letterSpacing: 0.3 }}>
        {label}
      </div>
      {children}
    </label>
  );
}

export function AmountInput({ value, onChange, placeholder }) {
  return (
    <div style={{ position: "relative" }}>
      <input
        style={{ ...inputStyle, paddingRight: 34, fontVariantNumeric: "tabular-nums" }}
        inputMode="numeric"
        placeholder={placeholder || "0"}
        value={value ? fmtVND(value) : ""}
        onChange={(e) => onChange(parseAmount(e.target.value))}
      />
      <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: "#8A9A94", fontSize: 14 }}>
        ₫
      </span>
    </div>
  );
}

export function Sheet({ title, onClose, children }) {
  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(10,25,20,.45)",
        display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#F7F9F8", width: "100%", maxWidth: 520,
          borderRadius: "18px 18px 0 0", padding: "18px 18px 26px",
          maxHeight: "88vh", overflowY: "auto",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontFamily: "Georgia, serif", color: "#14231E" }}>{title}</h2>
          <button
            onClick={onClose}
            style={{ border: "none", background: "#E5EBE8", borderRadius: 99, width: 30, height: 30, fontSize: 15, cursor: "pointer", color: "#43554F" }}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

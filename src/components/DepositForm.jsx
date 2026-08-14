import { useState, useEffect } from "react";
import { OWNERS, fmtVND, fmtDate, addMonths, today, projectedInterest, loadDraft, saveDraft } from "../lib/helpers";
import { Field, AmountInput, SplitBar, inputStyle, primaryBtn } from "./ui";

export default function DepositForm({ initial, onSubmit, submitLabel, maxTotal, maxTotalLabel, busy, draftKey, reasonField }) {
  const draft = draftKey ? loadDraft(draftKey) : null;
  const [bank, setBank] = useState(draft?.bank ?? initial?.bank ?? "");
  const [rate, setRate] = useState(draft?.rate ?? initial?.rate ?? "");
  const [termMonths, setTermMonths] = useState(draft?.termMonths ?? initial?.termMonths ?? 6);
  const [startDate, setStartDate] = useState(draft?.startDate ?? initial?.startDate ?? today());
  const [alloc, setAlloc] = useState(() => {
    if (draft?.alloc) return draft.alloc;
    const m = {};
    OWNERS.forEach((o) => {
      m[o.id] = initial?.allocations?.find((a) => a.owner === o.id)?.amount || 0;
    });
    return m;
  });
  const [note, setNote] = useState(draft?.note ?? initial?.note ?? "");
  const [editReason, setEditReason] = useState(draft?.editReason ?? "");

  useEffect(() => {
    if (!draftKey) return;
    saveDraft(draftKey, { bank, rate, termMonths, startDate, alloc, note, editReason });
  }, [draftKey, bank, rate, termMonths, startDate, alloc, note, editReason]);

  const total = OWNERS.reduce((s, o) => s + (alloc[o.id] || 0), 0);
  const preview = {
    allocations: OWNERS.map((o) => ({ owner: o.id, amount: alloc[o.id] || 0 })),
    rate: parseFloat(rate) || 0,
    termMonths: parseInt(termMonths, 10) || 0,
  };
  const overMax = maxTotal != null && total > maxTotal;
  const canSubmit =
    !busy && bank.trim() && total > 0 && preview.rate > 0 && preview.termMonths > 0 && !overMax &&
    (!reasonField || editReason.trim());

  return (
    <div>
      <Field label="NGÂN HÀNG">
        <input style={inputStyle} value={bank} placeholder="VD: Vietcombank" onChange={(e) => setBank(e.target.value)} />
      </Field>

      <div style={{ display: "flex", gap: 10 }}>
        <div style={{ flex: 1 }}>
          <Field label="LÃI SUẤT (%/NĂM)">
            <input style={inputStyle} inputMode="decimal" value={rate} placeholder="VD: 5.5"
              onChange={(e) => setRate(e.target.value.replace(",", "."))} />
          </Field>
        </div>
        <div style={{ flex: 1 }}>
          <Field label="KỲ HẠN (THÁNG)">
            <select style={inputStyle} value={termMonths} onChange={(e) => setTermMonths(e.target.value)}>
              {[1, 2, 3, 6, 9, 12, 13, 15, 18, 24, 36].map((m) => (
                <option key={m} value={m}>{m} tháng</option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      <Field label="NGÀY GỬI">
        <input style={inputStyle} type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
      </Field>

      <div style={{ fontSize: 12, fontWeight: 600, color: "#5C6E68", marginBottom: 6, letterSpacing: 0.3 }}>
        PHÂN BỔ NGUỒN TIỀN
      </div>
      {OWNERS.map((o) => (
        <div key={o.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <span style={{
            fontSize: 13, fontWeight: 600, color: o.color, background: o.soft,
            padding: "6px 10px", borderRadius: 8, minWidth: 100, textAlign: "center",
          }}>
            {o.label}
          </span>
          <div style={{ flex: 1 }}>
            <AmountInput value={alloc[o.id]} onChange={(v) => setAlloc((p) => ({ ...p, [o.id]: v }))} />
          </div>
        </div>
      ))}

      {maxTotal != null && (
        <div style={{
          background: overMax ? "#FBEBE7" : "#FBF6EA",
          border: `1px solid ${overMax ? "#E0C4BC" : "#EAD9AE"}`,
          borderRadius: 12, padding: "10px 14px", margin: "6px 0 12px",
          fontSize: 13, color: overMax ? "#B4452F" : "#7A5A10", fontVariantNumeric: "tabular-nums",
        }}>
          {overMax
            ? `Vượt quá số tiền có thể gửi lại (tối đa ${fmtVND(maxTotal)} ₫).`
            : <>{maxTotalLabel || "Có thể gửi lại tối đa"}: <b>{fmtVND(maxTotal)} ₫</b> · Rút ra: <b>{fmtVND(maxTotal - total)} ₫</b></>}
        </div>
      )}

      {total > 0 && (
        <div style={{ background: "#fff", border: "1px solid #E0E7E3", borderRadius: 12, padding: "12px 14px", margin: "6px 0 16px" }}>
          <SplitBar allocations={preview.allocations} />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontSize: 13, color: "#43554F" }}>
            <span>Tổng gửi: <b style={{ fontVariantNumeric: "tabular-nums" }}>{fmtVND(total)} ₫</b></span>
            <span>Lãi dự kiến: <b style={{ color: "#A97A17", fontVariantNumeric: "tabular-nums" }}>+{fmtVND(projectedInterest(preview))} ₫</b></span>
          </div>
          <div style={{ fontSize: 12, color: "#8A9A94", marginTop: 4 }}>
            Đáo hạn: {fmtDate(addMonths(startDate, preview.termMonths))}
          </div>
        </div>
      )}

      <Field label="GHI CHÚ (TÙY CHỌN)">
        <input style={inputStyle} value={note} placeholder="VD: sổ online, tự động tái tục..." onChange={(e) => setNote(e.target.value)} />
      </Field>

      {reasonField && (
        <Field label="LÝ DO SỬA — BẮT BUỘC, LƯU VÀO LỊCH SỬ">
          <input
            style={inputStyle}
            value={editReason}
            placeholder="VD: nhập nhầm lãi suất, cập nhật đúng số tiền gửi..."
            onChange={(e) => setEditReason(e.target.value)}
          />
        </Field>
      )}

      <button
        disabled={!canSubmit}
        onClick={() =>
          onSubmit(
            {
              bank: bank.trim(),
              rate: preview.rate,
              termMonths: preview.termMonths,
              startDate,
              allocations: preview.allocations.filter((a) => a.amount > 0),
              note: note.trim(),
            },
            editReason.trim()
          )
        }
        style={primaryBtn(canSubmit)}
      >
        {busy ? "Đang lưu…" : submitLabel}
      </button>
    </div>
  );
}

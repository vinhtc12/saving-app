import { useState } from "react";
import { ownerById, fmtVND, fmtDate, principalOf, projectedInterest, maturityOf, daysUntil, withdrawnByOwner, diffDeposit } from "../lib/helpers";
import { SplitBar } from "./ui";

export default function DepositCard({ dep, chain, edits, onRollover, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const principal = principalOf(dep);
  const dLeft = daysUntil(maturityOf(dep));
  const isActive = dep.status === "active";
  const due = isActive && dLeft <= 7;

  return (
    <div style={{
      background: "#fff", borderRadius: 14, padding: "14px 16px", marginBottom: 12,
      border: due ? "1.5px solid #C08A2D" : "1px solid #E0E7E3",
      boxShadow: "0 1px 3px rgba(15,40,30,.05)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", cursor: "pointer" }} onClick={() => setOpen(!open)}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, color: "#14231E" }}>
            {dep.bank}
            {chain.length > 1 && (
              <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 600, color: "#0F5D4A", background: "#E3EFEA", padding: "2px 8px", borderRadius: 99 }}>
                kỳ {chain.length}
              </span>
            )}
          </div>
          <div style={{ fontSize: 12.5, color: "#5C6E68", marginTop: 3 }}>
            {dep.termMonths} tháng · {dep.rate}%/năm · gửi {fmtDate(dep.startDate)}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 18, color: "#14231E", fontVariantNumeric: "tabular-nums" }}>
            {fmtVND(principal)} ₫
          </div>
          {isActive ? (
            <div style={{ fontSize: 12, marginTop: 2, fontWeight: 600, color: dLeft < 0 ? "#B4452F" : due ? "#A97A17" : "#5C6E68" }}>
              {dLeft < 0 ? `Quá hạn ${-dLeft} ngày` : dLeft === 0 ? "Đáo hạn hôm nay" : `Còn ${dLeft} ngày`}
            </div>
          ) : (
            <div style={{ fontSize: 12, marginTop: 2, color: "#8A9A94" }}>Đã tất toán {fmtDate(dep.closedDate)}</div>
          )}
        </div>
      </div>

      <div style={{ marginTop: 10 }}>
        <SplitBar allocations={dep.allocations} />
        <div style={{ display: "flex", gap: 12, marginTop: 6, fontSize: 12, color: "#5C6E68", flexWrap: "wrap" }}>
          {dep.allocations.map((a) => (
            <span key={a.owner}>
              <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 99, background: ownerById(a.owner).color, marginRight: 4 }} />
              {ownerById(a.owner).label} {fmtVND(a.amount)} ₫
            </span>
          ))}
          <span style={{ marginLeft: "auto", color: "#A97A17" }}>
            {isActive ? `Lãi dự kiến +${fmtVND(projectedInterest(dep))} ₫` : dep.actualInterest != null ? `Lãi đã nhận +${fmtVND(dep.actualInterest)} ₫` : ""}
          </span>
        </div>
        {!isActive && dep.withdrawnAmount > 0 && (
          <div style={{ marginTop: 8, fontSize: 12.5, color: "#8A5A26", background: "#FBF6EA", borderRadius: 8, padding: "6px 10px" }}>
            Đã rút <b style={{ fontVariantNumeric: "tabular-nums" }}>{fmtVND(dep.withdrawnAmount)} ₫</b>
            {dep.withdrawNote ? ` — ${dep.withdrawNote}` : ""}
            {dep.allocations.length > 1 && (
              <div style={{ marginTop: 4, display: "flex", gap: 10, flexWrap: "wrap" }}>
                {withdrawnByOwner(dep).map((w) => (
                  <span key={w.owner}>
                    {ownerById(w.owner).label}: <b style={{ fontVariantNumeric: "tabular-nums" }}>{fmtVND(w.amount)} ₫</b>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {open && (
        <div style={{ marginTop: 12, borderTop: "1px dashed #D5DDD9", paddingTop: 12 }}>
          {dep.note && <div style={{ fontSize: 13, color: "#5C6E68", marginBottom: 8 }}>Ghi chú: {dep.note}</div>}
          {chain.length > 1 && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#5C6E68", marginBottom: 6, letterSpacing: 0.3 }}>LỊCH SỬ ĐÁO HẠN</div>
              {chain.map((c, i) => (
                <div key={c.id} style={{ fontSize: 12.5, color: c.id === dep.id ? "#14231E" : "#8A9A94", marginBottom: 4, fontVariantNumeric: "tabular-nums" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 99, background: c.id === dep.id ? "#0F5D4A" : "#C4D0CB", flexShrink: 0 }} />
                    Kỳ {i + 1}: {fmtVND(principalOf(c))} ₫ · {c.rate}% · {fmtDate(c.startDate)} → {fmtDate(maturityOf(c))}
                    {c.actualInterest != null && <span style={{ color: "#A97A17" }}> (+{fmtVND(c.actualInterest)})</span>}
                  </div>
                  {c.withdrawnAmount > 0 && (
                    <div style={{ marginLeft: 16, color: "#8A5A26" }}>
                      ↳ rút {fmtVND(c.withdrawnAmount)} ₫{c.withdrawNote ? ` — ${c.withdrawNote}` : ""}
                      {c.allocations.length > 1 && (
                        <span>
                          {" "}(
                          {withdrawnByOwner(c).map((w, wi) => (
                            <span key={w.owner}>
                              {wi > 0 && ", "}
                              {ownerById(w.owner).label.toLowerCase()} {fmtVND(w.amount)} ₫
                            </span>
                          ))}
                          )
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          {edits && edits.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#5C6E68", marginBottom: 6, letterSpacing: 0.3 }}>LỊCH SỬ CHỈNH SỬA</div>
              {edits.map((e) => (
                <div key={e.id} style={{ fontSize: 12.5, color: "#43554F", marginBottom: 8 }}>
                  <div style={{ color: "#8A9A94", fontVariantNumeric: "tabular-nums" }}>{fmtDate(e.createdAt?.slice(0, 10))}</div>
                  <div>Lý do: {e.reason}</div>
                  {diffDeposit(e.before, e.after).map((c, i) => (
                    <div key={i} style={{ marginLeft: 10, color: "#5C6E68", fontVariantNumeric: "tabular-nums" }}>
                      ↳ {c.label}: {c.from} → {c.to}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
          <div style={{ display: "flex", gap: 10 }}>
            {isActive && (
              <>
                <button onClick={onRollover} style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: "none", background: due ? "#C08A2D" : "#0F5D4A", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
                  Đáo hạn / Tất toán
                </button>
                <button onClick={onEdit} style={{ padding: "10px 16px", borderRadius: 10, border: "1px solid #B9CFC7", background: "#fff", color: "#0F5D4A", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
                  Sửa
                </button>
              </>
            )}
            <button onClick={onDelete} style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #E0C4BC", background: "#fff", color: "#B4452F", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
              Xóa
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

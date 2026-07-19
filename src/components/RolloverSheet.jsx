import { useState } from "react";
import { ownerById, fmtVND, principalOf, projectedInterest, maturityOf } from "../lib/helpers";
import { Sheet, Field, AmountInput, inputStyle, primaryBtn } from "./ui";
import DepositForm from "./DepositForm";

export default function RolloverSheet({ dep, onClose, onSettle, busy }) {
  const [step, setStep] = useState(1);
  const [interest, setInterest] = useState(projectedInterest(dep));
  const [action, setAction] = useState("compound"); // compound | principal | partial | withdraw
  const [withdrawNote, setWithdrawNote] = useState("");
  const principal = principalOf(dep);
  const gross = principal + interest;

  const splitInterest = (amt) =>
    dep.allocations.map((a) => ({ owner: a.owner, amount: Math.round((amt * a.amount) / principal) }));

  const compoundAllocations = () => {
    const intSplit = splitInterest(interest);
    return dep.allocations.map((a) => ({
      owner: a.owner,
      amount: a.amount + (intSplit.find((i) => i.owner === a.owner)?.amount || 0),
    }));
  };

  const options = [
    { id: "compound", title: "Gộp lãi vào gốc, gửi tiếp", desc: `Sổ mới: ${fmtVND(gross)} ₫ · không rút gì` },
    { id: "principal", title: "Rút lãi, gửi lại gốc", desc: `Sổ mới: ${fmtVND(principal)} ₫ · rút ${fmtVND(interest)} ₫ tiền lãi` },
    { id: "partial", title: "Gửi lại một phần, rút một phần", desc: `Tự chọn số tiền gửi tiếp (tối đa ${fmtVND(gross)} ₫), phần còn lại rút ra` },
    { id: "withdraw", title: "Tất toán, rút toàn bộ", desc: `Rút ${fmtVND(gross)} ₫, không gửi tiếp` },
  ];

  const finish = (newDeposit) => {
    const newTotal = newDeposit ? newDeposit.allocations.reduce((s, a) => s + a.amount, 0) : 0;
    onSettle({
      interest,
      action,
      newDeposit,
      withdrawnAmount: gross - newTotal,
      withdrawNote: withdrawNote.trim(),
    });
  };

  return (
    <Sheet title={`Đáo hạn — ${dep.bank}`} onClose={onClose}>
      {step === 1 && (
        <div>
          <Field label="TIỀN LÃI THỰC NHẬN">
            <AmountInput value={interest} onChange={setInterest} />
          </Field>
          <div style={{ background: "#FBF6EA", border: "1px solid #EAD9AE", borderRadius: 12, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#7A5A10" }}>
            Lãi được chia theo tỷ lệ nguồn:{" "}
            {splitInterest(interest).map((s, i) => (
              <span key={s.owner}>
                {i > 0 && " · "}
                <b>{ownerById(s.owner).label.toLowerCase()}</b> +{fmtVND(s.amount)} ₫
              </span>
            ))}
          </div>

          {options.map((op) => (
            <button
              key={op.id}
              onClick={() => setAction(op.id)}
              style={{
                display: "block", width: "100%", textAlign: "left", marginBottom: 10,
                padding: "12px 14px", borderRadius: 12, cursor: "pointer",
                border: action === op.id ? "2px solid #0F5D4A" : "1px solid #D5DDD9",
                background: action === op.id ? "#E3EFEA" : "#fff",
              }}
            >
              <div style={{ fontWeight: 600, fontSize: 15, color: "#14231E" }}>{op.title}</div>
              <div style={{ fontSize: 13, color: "#5C6E68", marginTop: 2, fontVariantNumeric: "tabular-nums" }}>{op.desc}</div>
            </button>
          ))}

          {action !== "compound" && (
            <Field label="GHI CHÚ TIỀN RÚT RA — RÚT ĐỂ LÀM GÌ?">
              <input
                style={inputStyle}
                value={withdrawNote}
                placeholder="VD: sửa nhà, mua xe cho bố, đóng học phí..."
                onChange={(e) => setWithdrawNote(e.target.value)}
              />
            </Field>
          )}

          <button
            disabled={busy}
            onClick={() => {
              if (action === "withdraw") finish(null);
              else setStep(2);
            }}
            style={{ ...primaryBtn(!busy), marginTop: 6 }}
          >
            {busy ? "Đang lưu…" : action === "withdraw" ? "Xác nhận tất toán" : "Tiếp tục — thông tin sổ mới"}
          </button>
        </div>
      )}

      {step === 2 && (
        <div>
          <div style={{ fontSize: 13, color: "#5C6E68", marginBottom: 14 }}>
            Lãi suất, kỳ hạn và ngân hàng có thể thay đổi so với sổ cũ — sửa trực tiếp bên dưới.
          </div>
          <DepositForm
            initial={{
              bank: dep.bank,
              rate: dep.rate,
              termMonths: dep.termMonths,
              startDate: maturityOf(dep),
              allocations: action === "compound" ? compoundAllocations() : dep.allocations,
            }}
            maxTotal={action === "partial" ? gross : undefined}
            maxTotalLabel="Tổng gốc + lãi có thể gửi lại"
            submitLabel="Hoàn tất đáo hạn"
            busy={busy}
            onSubmit={finish}
          />
        </div>
      )}
    </Sheet>
  );
}

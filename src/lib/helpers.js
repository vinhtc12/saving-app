/* ================= Nguồn tiền ================= */
export const OWNERS = [
  { id: "me", label: "Của tôi", color: "#0F5D4A", soft: "#E3EFEA" },
  { id: "parents", label: "Của bố mẹ", color: "#3B5BA5", soft: "#E7ECF7" },
  { id: "mom", label: "Riêng của mẹ", color: "#9C4F8B", soft: "#F5E9F2" },
];
export const ownerById = (id) =>
  OWNERS.find((o) => o.id === id) || { id, label: id, color: "#8A9A94", soft: "#EEE" };

/* ================= Định dạng & ngày tháng ================= */
export const fmtVND = (n) =>
  (Math.round(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const parseAmount = (s) => parseInt((s || "").replace(/\D/g, ""), 10) || 0;

export const addMonths = (dateStr, m) => {
  const d = new Date(dateStr + "T00:00:00");
  const day = d.getDate();
  d.setMonth(d.getMonth() + m);
  if (d.getDate() < day) d.setDate(0);
  return d.toISOString().slice(0, 10);
};
export const fmtDate = (s) => {
  if (!s) return "—";
  const [y, m, d] = s.split("-");
  return `${d}/${m}/${y}`;
};
export const today = () => new Date().toISOString().slice(0, 10);
export const daysUntil = (s) => {
  const a = new Date(today() + "T00:00:00");
  const b = new Date(s + "T00:00:00");
  return Math.round((b - a) / 86400000);
};

/* ================= Tính toán sổ ================= */
export const principalOf = (dep) => dep.allocations.reduce((s, a) => s + a.amount, 0);
export const projectedInterest = (dep) =>
  Math.round((principalOf(dep) * (dep.rate / 100) * dep.termMonths) / 12);
export const maturityOf = (dep) => addMonths(dep.startDate, dep.termMonths);

// Chia số tiền đã rút về từng nguồn tiền, theo tỷ lệ đóng góp gốc (cùng cách chia lãi khi đáo hạn).
export const withdrawnByOwner = (dep) => {
  const total = principalOf(dep);
  if (!total || !dep.withdrawnAmount) return [];
  return dep.allocations.map((a) => ({
    owner: a.owner,
    amount: Math.round((dep.withdrawnAmount * a.amount) / total),
  }));
};

/* ================= Nháp form (giữ dữ liệu khi chuyển tab/app) ================= */
export const loadDraft = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
export const saveDraft = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* localStorage không khả dụng (vd Safari private mode) — bỏ qua */
  }
};
export const clearDraft = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    /* noop */
  }
};

/* ================= Map Supabase row <-> app object ================= */
export const fromDb = (r) => ({
  id: r.id,
  bank: r.bank,
  rate: Number(r.rate),
  termMonths: r.term_months,
  startDate: r.start_date,
  allocations: r.allocations || [],
  note: r.note || "",
  status: r.status,
  parentId: r.parent_id,
  closedDate: r.closed_date,
  actualInterest: r.actual_interest,
  closeAction: r.close_action,
  withdrawnAmount: r.withdrawn_amount || 0,
  withdrawNote: r.withdraw_note || "",
  createdAt: r.created_at,
});

export const fromDbEdit = (r) => ({
  id: r.id,
  depositId: r.deposit_id,
  reason: r.reason,
  before: r.before,
  after: r.after,
  createdAt: r.created_at,
});

// So sánh các trường có thể sửa giữa 2 bản ghi sổ, trả về danh sách thay đổi để hiển thị.
export const diffDeposit = (before, after) => {
  const changes = [];
  if (before.bank !== after.bank) changes.push({ label: "Ngân hàng", from: before.bank, to: after.bank });
  if (Number(before.rate) !== Number(after.rate)) changes.push({ label: "Lãi suất", from: `${before.rate}%`, to: `${after.rate}%` });
  if (Number(before.termMonths) !== Number(after.termMonths)) changes.push({ label: "Kỳ hạn", from: `${before.termMonths} tháng`, to: `${after.termMonths} tháng` });
  if (before.startDate !== after.startDate) changes.push({ label: "Ngày gửi", from: fmtDate(before.startDate), to: fmtDate(after.startDate) });
  if ((before.note || "") !== (after.note || "")) changes.push({ label: "Ghi chú", from: before.note || "—", to: after.note || "—" });

  const owners = new Set([...(before.allocations || []), ...(after.allocations || [])].map((a) => a.owner));
  owners.forEach((owner) => {
    const b = (before.allocations || []).find((a) => a.owner === owner)?.amount || 0;
    const a = (after.allocations || []).find((a) => a.owner === owner)?.amount || 0;
    if (b !== a) changes.push({ label: ownerById(owner).label, from: `${fmtVND(b)} ₫`, to: `${fmtVND(a)} ₫` });
  });

  return changes;
};

export const toDb = (d) => {
  const out = {};
  if (d.bank !== undefined) out.bank = d.bank;
  if (d.rate !== undefined) out.rate = d.rate;
  if (d.termMonths !== undefined) out.term_months = d.termMonths;
  if (d.startDate !== undefined) out.start_date = d.startDate;
  if (d.allocations !== undefined) out.allocations = d.allocations;
  if (d.note !== undefined) out.note = d.note;
  if (d.status !== undefined) out.status = d.status;
  if (d.parentId !== undefined) out.parent_id = d.parentId;
  if (d.closedDate !== undefined) out.closed_date = d.closedDate;
  if (d.actualInterest !== undefined) out.actual_interest = d.actualInterest;
  if (d.closeAction !== undefined) out.close_action = d.closeAction;
  if (d.withdrawnAmount !== undefined) out.withdrawn_amount = d.withdrawnAmount;
  if (d.withdrawNote !== undefined) out.withdraw_note = d.withdrawNote;
  return out;
};

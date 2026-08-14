import { createClient } from "@supabase/supabase-js";
import { fromDb, fromDbEdit, toDb, today } from "./helpers";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const configOk = Boolean(url && anonKey);
export const supabase = configOk ? createClient(url, anonKey) : null;

/* ================= Auth ================= */
export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export const signOut = () => supabase.auth.signOut();

/* ================= Deposits CRUD ================= */
export async function listDeposits() {
  const { data, error } = await supabase
    .from("deposits")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data.map(fromDb);
}

export async function insertDeposit(dep, userId) {
  const { error } = await supabase
    .from("deposits")
    .insert({ ...toDb(dep), user_id: userId });
  if (error) throw error;
}

export async function updateDeposit(id, patch) {
  const { error } = await supabase.from("deposits").update(toDb(patch)).eq("id", id);
  if (error) throw error;
}

const EDITABLE_FIELDS = ["bank", "rate", "termMonths", "startDate", "allocations", "note"];
const pickEditable = (obj) =>
  EDITABLE_FIELDS.reduce((o, k) => ({ ...o, [k]: obj[k] }), {});

/**
 * Sửa sổ + ghi lại lịch sử thay đổi kèm lý do.
 */
export async function updateDepositWithHistory(oldDep, patch, reason, userId) {
  await updateDeposit(oldDep.id, patch);
  const { error } = await supabase.from("deposit_edits").insert({
    deposit_id: oldDep.id,
    user_id: userId,
    reason,
    before: pickEditable(oldDep),
    after: pickEditable(patch),
  });
  if (error) throw error;
}

export async function listDepositEdits() {
  const { data, error } = await supabase
    .from("deposit_edits")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data.map(fromDbEdit);
}

export async function deleteDeposit(id) {
  const { error } = await supabase.from("deposits").delete().eq("id", id);
  if (error) throw error;
}

/**
 * Đáo hạn: đóng sổ cũ + (tùy chọn) tạo sổ mới liên kết sổ cũ.
 */
export async function settleRollover(oldDep, { interest, action, newDeposit, withdrawnAmount, withdrawNote }, userId) {
  await updateDeposit(oldDep.id, {
    status: "closed",
    closedDate: today(),
    actualInterest: interest,
    closeAction: action,
    withdrawnAmount: withdrawnAmount > 0 ? withdrawnAmount : 0,
    withdrawNote: withdrawnAmount > 0 ? withdrawNote : "",
  });
  if (newDeposit) {
    await insertDeposit({ ...newDeposit, status: "active", parentId: oldDep.id }, userId);
  }
}

/**
 * Nạp lại dữ liệu từ file backup .json (xuất bởi màn Cài đặt).
 * Ghi đè các sổ trùng id, thêm mới các sổ chưa có. Gán parent_id ở bước 2
 * để tránh lỗi ràng buộc khoá ngoại khi sổ cha/con cùng nằm trong 1 lần nạp.
 */
export async function importDeposits(deps, userId) {
  const rows = deps.map((d) => ({ id: d.id, user_id: userId, ...toDb(d), parent_id: null }));
  const { error } = await supabase.from("deposits").upsert(rows, { onConflict: "id" });
  if (error) throw error;

  for (const d of deps.filter((d) => d.parentId)) {
    const { error: e2 } = await supabase.from("deposits").update({ parent_id: d.parentId }).eq("id", d.id);
    if (e2) throw e2;
  }
}

/* ================= Realtime: đồng bộ đa thiết bị ================= */
export function subscribeDeposits(userId, onChange) {
  const channel = supabase
    .channel("deposits-sync")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "deposits", filter: `user_id=eq.${userId}` },
      onChange
    )
    .subscribe();
  return () => supabase.removeChannel(channel);
}

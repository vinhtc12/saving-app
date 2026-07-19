import { createClient } from "@supabase/supabase-js";
import { fromDb, toDb, today } from "./helpers";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const configOk = Boolean(url && anonKey);
export const supabase = configOk ? createClient(url, anonKey) : null;

/* ================= Auth ================= */
export const signInWithGoogle = () =>
  supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin },
  });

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

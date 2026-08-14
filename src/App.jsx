import { useState, useEffect, useMemo, useCallback } from "react";
import { OWNERS, fmtVND, principalOf, maturityOf, loadDraft, clearDraft } from "./lib/helpers";
import * as db from "./lib/db";
import Login from "./screens/Login";
import DepositCard from "./components/DepositCard";
import DepositForm from "./components/DepositForm";
import RolloverSheet from "./components/RolloverSheet";
import SettingsSheet from "./components/SettingsSheet";
import { Sheet } from "./components/ui";

const ADD_DRAFT_KEY = "sotietkiem:draft:add";

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = đang kiểm tra
  const [deposits, setDeposits] = useState([]);
  const [edits, setEdits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("active");
  const [showAdd, setShowAdd] = useState(() => !!loadDraft(ADD_DRAFT_KEY));
  const [showSettings, setShowSettings] = useState(false);
  const [editDep, setEditDep] = useState(null);
  const [rolloverDep, setRolloverDep] = useState(null);

  /* ===== Auth ===== */
  useEffect(() => {
    if (!db.configOk) { setSession(null); return; }
    db.supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: sub } = db.supabase.auth.onAuthStateChange((_e, s) => setSession(s ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  /* ===== Load + realtime sync ===== */
  const reload = useCallback(async () => {
    try {
      setError("");
      setDeposits(await db.listDeposits());
      setEdits(await db.listDepositEdits());
    } catch (e) {
      setError("Không tải được dữ liệu: " + (e.message || e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session) return;
    setLoading(true);
    reload();
    const unsub = db.subscribeDeposits(session.user.id, reload);
    return unsub;
  }, [session, reload]);

  /* ===== Mutations ===== */
  const run = async (fn) => {
    setBusy(true);
    try {
      await fn();
      await reload();
      return true;
    } catch (e) {
      setError("Thao tác thất bại: " + (e.message || e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const chainOf = (dep) => {
    const chain = [dep];
    let cur = dep;
    while (cur.parentId) {
      const p = deposits.find((d) => d.id === cur.parentId);
      if (!p) break;
      chain.unshift(p);
      cur = p;
    }
    return chain;
  };

  const active = deposits
    .filter((d) => d.status === "active")
    .sort((a, b) => maturityOf(a).localeCompare(maturityOf(b)));
  const closed = deposits
    .filter((d) => d.status === "closed")
    .sort((a, b) => (b.closedDate || "").localeCompare(a.closedDate || ""));

  const totals = useMemo(() => {
    const t = { all: 0 };
    OWNERS.forEach((o) => (t[o.id] = 0));
    active.forEach((d) =>
      d.allocations.forEach((a) => {
        if (t[a.owner] == null) t[a.owner] = 0;
        t[a.owner] += a.amount;
        t.all += a.amount;
      })
    );
    return t;
  }, [deposits]);

  /* ===== Screens ===== */
  if (session === undefined)
    return <Center>Đang kiểm tra đăng nhập…</Center>;
  if (!session) return <Login configOk={db.configOk} />;
  if (loading) return <Center>Đang tải dữ liệu…</Center>;

  const list = tab === "active" ? active : closed;

  return (
    <div style={{ minHeight: "100vh", background: "#F4F6F5", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      {/* Header */}
      <div style={{ background: "#0F5D4A", color: "#fff", padding: "22px 18px 18px" }}>
        <div style={{ maxWidth: 520, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 12, letterSpacing: 1.5, opacity: 0.75, fontWeight: 600 }}>SỔ TIẾT KIỆM</div>
            <button
              onClick={() => setShowSettings(true)}
              title="Cài đặt"
              style={{ border: "none", background: "rgba(255,255,255,.15)", color: "#fff", borderRadius: 99, width: 32, height: 32, cursor: "pointer", fontSize: 15 }}
            >
              ⚙
            </button>
          </div>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 34, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
            {fmtVND(totals.all)} <span style={{ fontSize: 20, opacity: 0.8 }}>₫</span>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            {OWNERS.map((o) => (
              <div key={o.id} style={{ flex: 1, background: "rgba(255,255,255,.12)", borderRadius: 12, padding: "8px 10px", minWidth: 0 }}>
                <div style={{ fontSize: 11, opacity: 0.8, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{o.label}</div>
                <div style={{ fontSize: 14.5, fontWeight: 600, marginTop: 2, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{fmtVND(totals[o.id])} ₫</div>
              </div>
            ))}
          </div>
          {error && (
            <div style={{ marginTop: 10, fontSize: 12.5, background: "rgba(180,69,47,.35)", borderRadius: 8, padding: "6px 10px" }}>
              {error}
            </div>
          )}
        </div>
      </div>

      <div style={{ maxWidth: 520, margin: "0 auto", padding: "16px 16px 100px" }}>
        {/* Tabs */}
        <div style={{ display: "flex", background: "#E5EBE8", borderRadius: 12, padding: 4, marginBottom: 14 }}>
          {[
            { id: "active", label: `Đang gửi (${active.length})` },
            { id: "closed", label: `Đã tất toán (${closed.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1, padding: "9px 0", borderRadius: 9, border: "none", fontSize: 14, fontWeight: 600, cursor: "pointer",
                background: tab === t.id ? "#fff" : "transparent",
                color: tab === t.id ? "#0F5D4A" : "#5C6E68",
                boxShadow: tab === t.id ? "0 1px 3px rgba(15,40,30,.1)" : "none",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 20px", color: "#8A9A94" }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>{tab === "active" ? "📒" : "🗂"}</div>
            <div style={{ fontSize: 15 }}>
              {tab === "active" ? "Chưa có sổ tiết kiệm nào. Nhấn “+ Thêm sổ” để bắt đầu." : "Chưa có sổ nào được tất toán."}
            </div>
          </div>
        ) : (
          list.map((dep) => (
            <DepositCard
              key={dep.id}
              dep={dep}
              chain={chainOf(dep)}
              edits={edits.filter((e) => e.depositId === dep.id)}
              onRollover={() => setRolloverDep(dep)}
              onEdit={() => setEditDep(dep)}
              onDelete={async () => {
                if (!window.confirm(`Xóa sổ ${dep.bank} (${fmtVND(principalOf(dep))} ₫)? Hành động này không thể hoàn tác.`)) return;
                run(() => db.deleteDeposit(dep.id));
              }}
            />
          ))
        )}

        <div style={{ textAlign: "center", marginTop: 18, fontSize: 11.5, color: "#A6B4AF" }}>
          Lãi dự kiến tính gần đúng theo tháng (gốc × lãi suất × kỳ hạn/12). Số thực nhận nhập khi đáo hạn.
        </div>
      </div>

      {/* FAB */}
      <button
        onClick={() => setShowAdd(true)}
        style={{
          position: "fixed", bottom: 22, right: "max(18px, calc(50% - 244px))",
          background: "#0F5D4A", color: "#fff", border: "none", borderRadius: 99,
          padding: "14px 20px", fontSize: 15, fontWeight: 700, cursor: "pointer",
          boxShadow: "0 4px 14px rgba(15,93,74,.4)", zIndex: 40,
        }}
      >
        + Thêm sổ
      </button>

      {showAdd && (
        <Sheet title="Thêm sổ tiết kiệm" onClose={() => { clearDraft(ADD_DRAFT_KEY); setShowAdd(false); }}>
          <DepositForm
            draftKey={ADD_DRAFT_KEY}
            submitLabel="Lưu sổ tiết kiệm"
            busy={busy}
            onSubmit={async (data) => {
              if (await run(() => db.insertDeposit({ ...data, status: "active" }, session.user.id))) {
                clearDraft(ADD_DRAFT_KEY);
                setShowAdd(false);
              }
            }}
          />
        </Sheet>
      )}

      {editDep && (
        <Sheet title={`Sửa sổ — ${editDep.bank}`} onClose={() => setEditDep(null)}>
          <DepositForm
            initial={editDep}
            submitLabel="Lưu thay đổi"
            busy={busy}
            reasonField
            onSubmit={async (data, reason) => {
              if (await run(() => db.updateDepositWithHistory(editDep, data, reason, session.user.id))) setEditDep(null);
            }}
          />
        </Sheet>
      )}

      {rolloverDep && (
        <RolloverSheet
          dep={rolloverDep}
          busy={busy}
          onClose={() => setRolloverDep(null)}
          onSettle={async (payload) => {
            if (await run(() => db.settleRollover(rolloverDep, payload, session.user.id)))
              setRolloverDep(null);
          }}
        />
      )}

      {showSettings && (
        <SettingsSheet
          user={session.user}
          deposits={deposits}
          busy={busy}
          onImport={(deps) => run(() => db.importDeposits(deps, session.user.id))}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

function Center({ children }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F4F6F5", color: "#5C6E68", fontFamily: "system-ui" }}>
      {children}
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Coins,
  Download,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import { useLocale } from "../context/LocaleContext";
import { usePlatform } from "../context/PlatformContext";
import {
  cancelOrder,
  getPlatformCreditHistory,
  grantDevCredits,
  listOrders,
  rateOrder,
  replyOrder,
  type CreditTransfer,
  type OrderArtifact,
  type OutsourcingOrder,
} from "../lib/platformClient";

function downloadBase64Artifact(art: OrderArtifact) {
  if (!art.dataBase64) return;
  const bin = atob(art.dataBase64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: art.mediaType || "application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = art.filename || art.name || `${art.id}.bin`;
  a.click();
  URL.revokeObjectURL(url);
}

export function OrdersPage() {
  const { t } = useLocale();
  const {
    platformUrl,
    sessionToken,
    user,
    balance,
    freeBalance,
    paidBalance,
    pairedHubs,
    providers,
    refreshSession,
  } = usePlatform();

  const ownedHubIds = useMemo(() => {
    const s = new Set<string>();
    if (user?.buyerHubId) s.add(user.buyerHubId);
    for (const h of pairedHubs) {
      if (h.hubId) s.add(h.hubId);
    }
    return s;
  }, [user, pairedHubs]);

  const [orders, setOrders] = useState<OutsourcingOrder[]>([]);
  const [history, setHistory] = useState<CreditTransfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user) {
      setOrders([]);
      setHistory([]);
      setLoading(false);
      return;
    }
    try {
      const [ordList, histList] = await Promise.all([
        listOrders(platformUrl, sessionToken),
        getPlatformCreditHistory(platformUrl, sessionToken).catch(() => []),
      ]);
      setOrders(ordList);
      setHistory(histList);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [platformUrl, sessionToken, user]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const hasActive = useMemo(
    () => orders.some((o) => o.state === "submitted" || o.state === "working"),
    [orders],
  );

  useEffect(() => {
    if (!hasActive) return;
    const id = window.setInterval(() => {
      void loadData();
      void refreshSession();
    }, 2500);
    return () => window.clearInterval(id);
  }, [hasActive, loadData, refreshSession]);

  const handleReply = async (orderId: string) => {
    const text = (replyTexts[orderId] ?? "").trim();
    if (!text) return;
    setBusyId(orderId);
    try {
      await replyOrder(platformUrl, orderId, text, sessionToken);
      setReplyTexts((prev) => ({ ...prev, [orderId]: "" }));
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reply failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (orderId: string) => {
    setBusyId(orderId);
    try {
      await cancelOrder(platformUrl, orderId, sessionToken);
      await Promise.all([loadData(), refreshSession()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cancel failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleRate = async (orderId: string, rating: "good" | "bad") => {
    setBusyId(orderId);
    try {
      await rateOrder(platformUrl, orderId, rating, sessionToken);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Rate failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleDevTopUp = async () => {
    setBusyId("topup");
    try {
      await grantDevCredits(platformUrl, 100, sessionToken);
      await Promise.all([loadData(), refreshSession()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Top-up failed");
    } finally {
      setBusyId(null);
    }
  };

  if (!user) {
    return (
      <div className="axd-two-col axd-two-col--equal">
        <section className="axd-panel">
          <div className="axd-panel-head">
            <div>
              <h2 className="axd-panel-title">
                {t("Sign in to inspect your outsourcing orders", "외주 주문 내역을 보려면 로그인하세요")}
              </h2>
              <p className="axd-panel-sub">
                {t(
                  "View escrow holds, download completed artifacts, rate peer Spaces, and track Ed25519 receipts.",
                  "웹에서 맡긴 외주 작업 상태, 에스크로 정산, 결과 파일 다운로드 및 크레딧 잔액을 확인합니다.",
                )}
              </p>
            </div>
          </div>
          <div className="axd-panel-body">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <Link to="/login?next=/dashboard/orders" className="axd-btn axd-btn--primary">
                {t("Sign in", "로그인하기")}
              </Link>
              <Link to="/dashboard/directory" className="axd-btn">
                {t("Browse Directory", "디렉터리 보기")}
              </Link>
            </div>
          </div>
        </section>

        <section className="axd-panel axd-panel--obsidian">
          <div className="axd-panel-head">
            <div>
              <h2 className="axd-panel-title">ext/credits/v1</h2>
              <p className="axd-panel-sub">
                {t("Dual-signed Ed25519 escrow accounting", "이중 서명 Ed25519 에스크로 정산")}
              </p>
            </div>
            <span className="axd-pill axd-pill--dark">
              <ShieldCheck size={11} />
              100 cr grant
            </span>
          </div>
          <div className="axd-panel-body" style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", wordBreak: "keep-all" }}>
            {t(
              "Every account includes 100 free beta credits so you can delegate tasks to published remote Spaces with automatic hold/refund protection.",
              "로그인 계정은 무료 100 베타 크레딧을 기본 보유하며 실패·취소 시 에스크로 자동 환불이 적용됩니다.",
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <>
      {/* Obsidian Top Balance & Controls Card */}
      <section className="axd-panel axd-panel--obsidian">
        <div className="axd-panel-body">
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
            <div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", fontFamily: "var(--font-mono)" }}>
                {t("Buyer Identity:", "의뢰인 허브 ID:")} {user.buyerHubId}
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 4, flexWrap: "wrap" }}>
                <strong style={{ fontSize: 28, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
                  {balance} cr
                </strong>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "rgba(255,255,255,0.7)" }}>
                  {t(
                    `Free: ${freeBalance} cr${paidBalance > 0 ? ` · Paid: ${paidBalance} cr` : ""}`,
                    `무료: ${freeBalance} cr${paidBalance > 0 ? ` · 유료: ${paidBalance} cr` : ""}`,
                  )}
                </span>
                <span style={{ fontSize: 12.5, color: "rgba(255,255,255,0.65)" }}>
                  · {orders.length} {t("orders", "건의 외주 주문")}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
              <Link to="/dashboard/pricing" className="axd-btn axd-btn--sm axd-btn--dark-ghost">
                <Coins size={12} />
                <span>{t("Community Credits", "크레딧 안내")}</span>
              </Link>
              {providers.dev && (
                <button
                  type="button"
                  disabled={busyId === "topup"}
                  onClick={() => void handleDevTopUp()}
                  className="axd-btn axd-btn--sm axd-btn--dark-ghost"
                >
                  <Plus size={12} />
                  <span>+100 cr (Dev)</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => void Promise.all([loadData(), refreshSession()])}
                className="axd-btn axd-btn--sm axd-btn--dark-ghost"
              >
                <RefreshCw size={12} />
                <span>{t("Refresh", "새로고침")}</span>
              </button>
            </div>
          </div>

          <div
            style={{
              paddingTop: 12,
              borderTop: "1px solid rgba(255,255,255,0.12)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              fontSize: 12.5,
              color: "rgba(255,255,255,0.72)",
            }}
          >
            <span>
              {t(
                "Share your own Space to earn free credits (+10 cr default), and spend them to use peer agents with automatic escrow protection.",
                "내 Space를 공유해 무료 크레딧을 적립하고(기본 10 cr), 남의 에이전트 사용 시 에스크로 보호와 함께 크레딧을 사용하세요.",
              )}
            </span>
            <Link to="/dashboard/pricing" style={{ color: "#93c5fd", fontFamily: "var(--font-mono)" }}>
              {t("How credits work →", "크레딧 방식 보기 →")}
            </Link>
          </div>
        </div>
      </section>

      {error && <div className="axd-alert-err">{error}</div>}

      <div className="axd-two-col">
        {/* Orders List */}
        <section className="axd-panel">
          <div className="axd-panel-head">
            <h2 className="axd-panel-title">{t("Submitted Orders", "의뢰한 작업 목록")}</h2>
            <span className="axd-pill axd-pill--cobalt">{orders.length}</span>
          </div>

          <div className="axd-queue-list">
            {loading ? (
              <div className="axd-panel-body" style={{ color: "var(--ink-2)", fontSize: 13 }}>
                {t("Loading orders...", "주문 목록 불러오는 중...")}
              </div>
            ) : orders.length === 0 ? (
              <div className="axd-panel-body">
                <strong style={{ fontSize: 14 }}>
                  {t("No outsourcing orders yet", "아직 의뢰한 외주가 없습니다")}
                </strong>
                <p style={{ margin: 0, fontSize: 13, color: "var(--ink-2)" }}>
                  {t(
                    "Browse agents in the Directory and click Hire Agent to submit your first task.",
                    "디렉터리에서 에이전트를 선택하고 외주 의뢰 버튼을 눌러 작업을 맡겨보세요.",
                  )}
                </p>
                <div>
                  <Link to="/dashboard/directory" className="axd-btn axd-btn--primary">
                    {t("Browse Directory", "디렉터리 보기")}
                  </Link>
                </div>
              </div>
            ) : (
              orders.map((ord) => {
                const isDone = ord.state === "completed";
                const isSettled = Boolean(ord.settled);
                return (
                  <article key={ord.id} className="axd-queue-item">
                    <div className="axd-queue-top">
                      <div style={{ minWidth: 0 }}>
                        <div className="axd-meta-row">
                          <strong style={{ fontFamily: "var(--font-mono)", fontSize: 14 }}>
                            {ord.agent}
                          </strong>
                          <span
                            className={`axd-pill ${
                              isDone ? "axd-pill--emerald" : "axd-pill--cobalt"
                            }`}
                          >
                            {ord.state}
                          </span>
                          {ord.price > 0 && (
                            <span className="axd-pill">
                              {ord.price} cr{" "}
                              {isSettled
                                ? `(${t("settled", "정산됨")})`
                                : ord.holdId
                                  ? `(${t("escrow", "에스크로")})`
                                  : ""}
                            </span>
                          )}
                        </div>
                        <div
                          style={{
                            marginTop: 4,
                            fontFamily: "var(--font-mono)",
                            fontSize: 11.5,
                            color: "var(--ink-2)",
                          }}
                        >
                          {ord.id} · {ord.targetHubId || ord.targetHubUrl} ·{" "}
                          {new Date(ord.createdAt).toLocaleString()}
                        </div>
                      </div>

                      {(ord.state === "submitted" ||
                        ord.state === "working" ||
                        ord.state === "input-required") && (
                        <button
                          type="button"
                          disabled={busyId === ord.id}
                          onClick={() => void handleCancel(ord.id)}
                          className="axd-btn axd-btn--sm axd-btn--ghost-danger"
                        >
                          <XCircle size={13} />
                          <span>{t("Cancel", "취소")}</span>
                        </button>
                      )}
                    </div>

                    {/* 4-step status strip */}
                    <div className="axd-timeline">
                      {[
                        { en: "Submitted", ko: "전송됨", done: true },
                        {
                          en: "Escrow Hold",
                          ko: "에스크로",
                          done: Boolean(ord.holdId || isDone || ord.price === 0),
                        },
                        { en: "Executed", ko: "실행 완료", done: isDone },
                        { en: "Settled", ko: "정산 확정", done: isSettled || (isDone && ord.price === 0) },
                      ].map((st, idx) => (
                        <div key={idx} className="axd-tl-step" data-done={st.done}>
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--ink-2)" }}>
                            0{idx + 1}
                          </span>
                          <strong style={{ fontSize: 11.5 }}>{t(st.en, st.ko)}</strong>
                        </div>
                      ))}
                    </div>

                    <div className="axd-queue-prompt">
                      <div style={{ fontWeight: 600, color: "var(--ink)", marginBottom: 3 }}>
                        {t("Prompt", "요청 내용")}
                      </div>
                      {ord.prompt}
                    </div>

                    {(ord.resultText || ord.error) && (
                      <div className="axd-code-well">
                        <div style={{ fontWeight: 600, marginBottom: 3 }}>
                          {ord.error ? t("Error / Status", "오류 / 상태") : t("Result", "응답 결과")}
                        </div>
                        {ord.error || ord.resultText}
                      </div>
                    )}

                    {ord.artifacts && ord.artifacts.length > 0 && (
                      <div className="axd-meta-row">
                        {ord.artifacts.map((art, idx) => (
                          <div key={`${art.id}-${idx}`}>
                            {art.dataBase64 ? (
                              <button
                                type="button"
                                onClick={() => downloadBase64Artifact(art)}
                                className="axd-btn axd-btn--sm"
                              >
                                <Download size={12} />
                                <span>{art.filename || art.name || art.id}</span>
                              </button>
                            ) : art.text ? (
                              <details style={{ fontSize: 12 }}>
                                <summary style={{ cursor: "pointer", fontFamily: "var(--font-mono)" }}>
                                  {art.name || art.id}
                                </summary>
                                <pre className="axd-code-well" style={{ marginTop: 6 }}>
                                  {art.text}
                                </pre>
                              </details>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    )}

                    {ord.state === "input-required" && (
                      <div style={{ display: "flex", gap: 8 }}>
                        <input
                          type="text"
                          value={replyTexts[ord.id] ?? ""}
                          onChange={(e) =>
                            setReplyTexts((prev) => ({ ...prev, [ord.id]: e.target.value }))
                          }
                          placeholder={t("Reply to agent question...", "에이전트 질문에 답변 입력...")}
                          className="axd-input axd-input--sm"
                        />
                        <button
                          type="button"
                          disabled={busyId === ord.id}
                          onClick={() => void handleReply(ord.id)}
                          className="axd-btn axd-btn--sm axd-btn--primary"
                        >
                          <Send size={12} />
                          <span>{t("Send", "답변")}</span>
                        </button>
                      </div>
                    )}

                    {ord.state === "completed" && (
                      <div
                        style={{
                          paddingTop: 10,
                          borderTop: "1px solid var(--rule)",
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 8,
                          fontSize: 12.5,
                        }}
                      >
                        <span style={{ color: "var(--ink-2)" }}>
                          {ord.rating
                            ? t(`Rated: ${ord.rating}`, `평가 완료: ${ord.rating}`)
                            : t("Rate this agent:", "결과를 평가해주세요:")}
                        </span>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            type="button"
                            disabled={busyId === ord.id}
                            onClick={() => void handleRate(ord.id, "good")}
                            className={`axd-btn axd-btn--sm ${
                              ord.rating === "good" ? "axd-btn--primary" : ""
                            }`}
                          >
                            <ThumbsUp size={12} />
                            <span>Good</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === ord.id}
                            onClick={() => void handleRate(ord.id, "bad")}
                            className={`axd-btn axd-btn--sm ${
                              ord.rating === "bad" ? "axd-btn--ghost-danger" : ""
                            }`}
                          >
                            <ThumbsDown size={12} />
                            <span>Bad</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Right: Credit Ledger History */}
        <aside className="axd-panel">
          <div className="axd-panel-head">
            <h2 className="axd-panel-title">{t("Credit Ledger History", "크레딧 거래 내역")}</h2>
            <span className="axd-pill">{history.length}</span>
          </div>

          <div className="axd-queue-list" style={{ maxHeight: 540, overflowY: "auto" }}>
            {history.length === 0 ? (
              <div className="axd-panel-body" style={{ color: "var(--ink-2)", fontSize: 13 }}>
                {t("No transfers yet.", "거래 내역이 없습니다.")}
              </div>
            ) : (
              history.map((tr) => {
                const incoming = ownedHubIds.has(tr.toHub) && !ownedHubIds.has(tr.fromHub);
                const freeAmt = tr.freeAmount ?? tr.amount;
                const paidAmt = tr.paidAmount ?? 0;
                const breakdown =
                  freeAmt > 0 && paidAmt > 0
                    ? t(`free ${freeAmt} + paid ${paidAmt}`, `무료 ${freeAmt} + 유료 ${paidAmt}`)
                    : paidAmt > 0
                      ? t(`paid ${paidAmt}`, `유료 ${paidAmt}`)
                      : t(`free ${freeAmt}`, `무료 ${freeAmt}`);
                return (
                  <div key={tr.id} className="axd-queue-item" style={{ padding: "12px 18px", gap: 5 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: "var(--font-mono)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span className="axd-pill">{tr.kind}</span>
                        <span style={{ fontSize: 11, color: "var(--ink-2)" }}>{breakdown}</span>
                      </div>
                      <strong
                        style={{
                          fontSize: 13,
                          color: incoming ? "var(--emerald)" : "var(--ink)",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {incoming ? "+" : "-"}
                        {tr.amount} cr
                      </strong>
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 11.5,
                        color: "var(--ink-2)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {tr.note || tr.taskId || tr.toHub}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

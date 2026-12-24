import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Send, Upload, X } from "lucide-react";
import { useLocale } from "../context/LocaleContext";
import { usePlatform } from "../context/PlatformContext";
import {
  extractCreditsMeta,
  type DirectorySearchHit,
} from "../lib/directoryClient";
import { createOrder, type OrderFileInput } from "../lib/platformClient";

interface OrderModalProps {
  hit: DirectorySearchHit | null;
  onClose: () => void;
  onCreated?: (orderId: string) => void;
}

export function OrderModal({ hit, onClose, onCreated }: OrderModalProps) {
  const { t } = useLocale();
  const { platformUrl, sessionToken, user, balance, freeBalance, paidBalance, refreshSession } = usePlatform();

  const [prompt, setPrompt] = useState("");
  const [files, setFiles] = useState<OrderFileInput[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!hit) return null;

  const meta = extractCreditsMeta(hit.card);
  const insufficient = meta.price > 0 && balance < meta.price;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    if (picked.length === 0) return;
    const loaded: OrderFileInput[] = [];
    for (const f of picked) {
      if (f.size > 5 * 1024 * 1024) {
        setError(t("Files must be under 5MB.", "첨부 파일은 5MB 이하만 지원합니다."));
        continue;
      }
      const buf = await f.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let binary = "";
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      loaded.push({
        name: f.name,
        mediaType: f.type || "application/octet-stream",
        dataBase64: btoa(binary),
      });
    }
    setFiles((prev) => [...prev, ...loaded]);
    e.target.value = "";
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const ord = await createOrder(
        platformUrl,
        {
          targetHubId: hit.hubId,
          targetHubUrl: hit.hubUrl,
          agent: hit.agent,
          prompt: prompt.trim(),
          files: files.length > 0 ? files : undefined,
        },
        sessionToken,
      );
      await refreshSession();
      setPrompt("");
      setFiles([]);
      onCreated?.(ord.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="axd-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
    >
      <div className="axd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="axd-modal-head">
          <div>
            <h2 id="order-modal-title" style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
              {t("Hire Agent:", "외주 의뢰:")}{" "}
              <code style={{ fontSize: 14 }}>{hit.card.name || hit.agent}</code>
            </h2>
            <p style={{ margin: "2px 0 0", fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--ink-2)" }}>
              {hit.hubName ? `${hit.hubName} (${hit.hubId})` : hit.hubId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="axd-btn axd-btn--sm"
            aria-label={t("Close", "닫기")}
          >
            <X size={14} />
          </button>
        </div>

        <div className="axd-modal-body">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
            <div style={{ padding: "10px 12px", borderRadius: 12, background: "var(--paper)", border: "1px solid var(--rule)" }}>
              <div style={{ fontSize: 11.5, color: "var(--ink-2)" }}>{t("Price", "가격")}</div>
              <div style={{ fontFamily: "var(--font-mono)", fontWeight: 700, marginTop: 2 }}>
                {meta.price > 0 ? `${meta.price} cr` : t("Free", "무료")}
              </div>
            </div>
            <div style={{ padding: "10px 12px", borderRadius: 12, background: "var(--paper)", border: "1px solid var(--rule)" }}>
              <div style={{ fontSize: 11.5, color: "var(--ink-2)" }}>{t("Approval", "승인 방식")}</div>
              <div style={{ fontFamily: "var(--font-mono)", fontWeight: 700, marginTop: 2 }}>
                {meta.approval ?? "manual"}
              </div>
            </div>
            <div style={{ padding: "10px 12px", borderRadius: 12, background: "var(--paper)", border: "1px solid var(--rule)" }}>
              <div style={{ fontSize: 11.5, color: "var(--ink-2)" }}>{t("Your Balance", "보유 크레딧")}</div>
              <div style={{ fontFamily: "var(--font-mono)", fontWeight: 700, marginTop: 2 }}>
                {user ? `${balance} cr` : "-"}
              </div>
              {user && (
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--ink-2)", marginTop: 2 }}>
                  {t(
                    `Free ${freeBalance}${paidBalance > 0 ? ` · Paid ${paidBalance}` : ""}`,
                    `무료 ${freeBalance}${paidBalance > 0 ? ` · 유료 ${paidBalance}` : ""}`,
                  )}
                </div>
              )}
            </div>
          </div>

          {!user ? (
            <div
              style={{
                padding: 16,
                borderRadius: 12,
                background: "var(--paper)",
                border: "1px solid var(--rule)",
                display: "grid",
                gap: 12,
              }}
            >
              <p style={{ margin: 0, fontSize: 13, color: "var(--ink-2)", wordBreak: "keep-all" }}>
                {t(
                  "Sign in to submit web outsourcing orders with automatic escrow protection and Ed25519 receipt settlement.",
                  "웹에서 에스크로 보호와 함께 외주를 의뢰하고 결과를 받으려면 먼저 로그인하세요.",
                )}
              </p>
              <div>
                <Link
                  to={`/login?next=${encodeURIComponent("/dashboard/directory")}`}
                  className="axd-btn axd-btn--primary"
                >
                  {t("Sign in", "로그인하기")}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
              <div className="axd-field">
                <label htmlFor="order-prompt">{t("Task Instructions (Prompt)", "작업 요청 내용")}</label>
                <textarea
                  id="order-prompt"
                  rows={4}
                  required
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={t(
                    "Describe what you want this agent to produce...",
                    "에이전트에게 맡길 작업 내용을 자세히 입력하세요...",
                  )}
                  className="axd-textarea"
                />
              </div>

              <div style={{ display: "grid", gap: 8 }}>
                <label className="axd-btn axd-btn--sm" style={{ width: "fit-content" }}>
                  <Upload size={13} />
                  <span>{t("Attach files (optional)", "파일 첨부 (선택)")}</span>
                  <input type="file" multiple style={{ display: "none" }} onChange={handleFileChange} />
                </label>

                {files.length > 0 && (
                  <div className="axd-meta-row">
                    {files.map((f, idx) => (
                      <span key={`${f.name}-${idx}`} className="axd-pill">
                        <span>{f.name}</span>
                        <button
                          type="button"
                          onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                          style={{ border: "none", background: "none", cursor: "pointer", padding: 0 }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {insufficient && (
                <div className="axd-pill axd-pill--amber" style={{ height: "auto", padding: "7px 10px" }}>
                  <span>
                    {t(
                      "Insufficient credits for this request. Publish your own Space to earn free credits — ",
                      "보유 크레딧이 부족합니다. 내 Space를 공유해 무료 크레딧을 적립해 보세요 — ",
                    )}
                    <Link to="/dashboard/pricing" onClick={onClose} style={{ textDecoration: "underline", color: "inherit" }}>
                      {t("how credits work", "크레딧 안내 보기")}
                    </Link>
                  </span>
                </div>
              )}

              {error && <div className="axd-alert-err">{error}</div>}

              <div className="axd-modal-foot" style={{ margin: "0 -20px -18px" }}>
                <button type="button" onClick={onClose} className="axd-btn">
                  {t("Cancel", "취소")}
                </button>
                <button
                  type="submit"
                  disabled={submitting || insufficient}
                  className="axd-btn axd-btn--primary"
                >
                  <Send size={13} />
                  <span>
                    {submitting
                      ? t("Submitting...", "전송 중...")
                      : meta.price > 0
                        ? t(`Hold ${meta.price} cr & Send`, `${meta.price} cr 에스크로 후 의뢰`)
                        : t("Send Request", "외주 의뢰")}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

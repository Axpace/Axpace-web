import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, X } from "lucide-react";
import { useDirectory } from "../context/DirectoryContext";
import { useLocale } from "../context/LocaleContext";
import { CREDITS_EXTENSION_URI, sampleHubs } from "../data/sampleDirectory";
import { getHubDetail, resolveAgentUrl, type HubDetail } from "../lib/directoryClient";

interface HubDetailModalProps {
  hubId: string | null;
  onClose: () => void;
}

export function HubDetailModal({ hubId, onClose }: HubDetailModalProps) {
  const { t } = useLocale();
  const { baseUrl, isUsingSampleData, recordTrace } = useDirectory();
  const [hub, setHub] = useState<HubDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedAgent, setCopiedAgent] = useState<string | null>(null);

  useEffect(() => {
    if (!hubId) {
      setHub(null);
      setError(null);
      return;
    }

    const controller = new AbortController();

    async function load() {
      if (!hubId) return;
      if (isUsingSampleData) {
        const sample = sampleHubs[hubId] ?? null;
        setHub(sample);
        setError(sample ? null : t("Sample hub not found.", "샘플 허브를 찾을 수 없습니다."));
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const detail = await getHubDetail(baseUrl, hubId, {
          signal: controller.signal,
          onTrace: recordTrace,
        });
        if (!controller.signal.aborted) {
          setHub(detail);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setHub(null);
          setError(err instanceof Error ? err.message : "Failed to load hub details");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [hubId, baseUrl, isUsingSampleData, recordTrace, t]);

  useEffect(() => {
    if (!hubId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hubId, onClose]);

  if (!hubId) return null;

  const copyRemoteCmd = async (agentName: string, agentUrl: string) => {
    const cmd = `axpace space add ${agentName} --runner remote-a2a --url ${agentUrl}`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedAgent(agentName);
      window.setTimeout(() => setCopiedAgent(null), 1600);
    } catch {
      // Ignore clipboard write errors
    }
  };

  return (
    <div
      className="axd-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="hub-modal-title"
    >
      <div className="axd-modal axd-modal--wide" onClick={(e) => e.stopPropagation()}>
        <div className="axd-modal-head">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <h2 id="hub-modal-title" style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
                {hub?.name ?? hubId}
              </h2>
              {isUsingSampleData && <span className="axd-pill">{t("Sample", "샘플")}</span>}
            </div>
            <p style={{ margin: "2px 0 0", fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--ink-2)" }}>
              GET /v1/hubs/{hubId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="axd-btn axd-btn--sm"
            aria-label={t("Close hub details", "허브 상세 닫기")}
          >
            <X size={14} />
          </button>
        </div>

        <div className="axd-modal-body">
          {loading && (
            <div style={{ color: "var(--ink-2)", fontSize: 13 }}>
              {t("Loading hub details...", "허브 상세 정보를 불러오는 중...")}
            </div>
          )}

          {!loading && error && <div className="axd-alert-err">{error}</div>}

          {!loading && hub && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 12, background: "var(--paper)", border: "1px solid var(--rule)" }}>
                  <div style={{ fontSize: 11.5, color: "var(--ink-2)" }}>{t("Hub ID", "허브 ID")}</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 600, marginTop: 4, overflowWrap: "anywhere" }}>
                    {hub.hubId}
                  </div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, background: "var(--paper)", border: "1px solid var(--rule)" }}>
                  <div style={{ fontSize: 11.5, color: "var(--ink-2)" }}>{t("Endpoint URL", "허브 URL")}</div>
                  <a
                    href={hub.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      fontFamily: "var(--font-mono)",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "var(--cobalt)",
                      marginTop: 4,
                      overflowWrap: "anywhere",
                    }}
                  >
                    <span>{hub.url}</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
                <div style={{ padding: 12, borderRadius: 12, background: "var(--paper)", border: "1px solid var(--rule)" }}>
                  <div style={{ fontSize: 11.5, color: "var(--ink-2)" }}>{t("Last Heartbeat", "최근 하트비트")}</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 600, marginTop: 4 }}>
                    {new Date(hub.lastSeen).toLocaleString()}
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gap: 10 }}>
                <h3 style={{ margin: 0, fontSize: 13.5, fontWeight: 600 }}>
                  {t("Registered A2A Agent Cards", "등록된 A2A Agent Card")} ({hub.agents.length})
                </h3>

                {hub.agents.map((card) => {
                  const hasCredits = card.capabilities?.extensions?.some(
                    (ext) => ext.uri === CREDITS_EXTENSION_URI,
                  );
                  const connectUrl = resolveAgentUrl(card, hub.url, card.name);
                  return (
                    <div
                      key={card.name}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        background: "var(--paper)",
                        border: "1px solid var(--rule)",
                        display: "grid",
                        gap: 8,
                      }}
                    >
                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                        <div className="axd-meta-row">
                          <strong style={{ fontFamily: "var(--font-mono)", fontSize: 13.5 }}>
                            {card.name}
                          </strong>
                          {card.protocolVersion && (
                            <span className="axd-pill">A2A {card.protocolVersion}</span>
                          )}
                          {hasCredits && (
                            <span className="axd-pill axd-pill--emerald">ext/credits/v1</span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => void copyRemoteCmd(card.name, connectUrl)}
                          className="axd-btn axd-btn--sm"
                        >
                          {copiedAgent === card.name ? <Check size={12} /> : <Copy size={12} />}
                          <span>
                            {copiedAgent === card.name
                              ? t("Copied CLI", "명령 복사됨")
                              : t("Copy remote-a2a", "remote-a2a 복사")}
                          </span>
                        </button>
                      </div>

                      {card.description && (
                        <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-2)" }}>
                          {card.description}
                        </p>
                      )}

                      {card.defaultOutputModes && card.defaultOutputModes.length > 0 && (
                        <div className="axd-meta-row">
                          <span style={{ fontSize: 11.5, color: "var(--ink-2)" }}>
                            {t("Output MIME:", "출력 MIME:")}
                          </span>
                          {card.defaultOutputModes.map((mode) => (
                            <span key={mode} className="axd-pill">
                              {mode}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

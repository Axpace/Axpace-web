import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Copy, Search, Send, ThumbsDown, ThumbsUp } from "lucide-react";
import { DirectoryStatusBanner } from "../components/DirectoryStatusBanner";
import { HubDetailModal } from "../components/HubDetailModal";
import { OrderModal } from "../components/OrderModal";
import { useDirectory } from "../context/DirectoryContext";
import { useLocale } from "../context/LocaleContext";
import { filterSampleHits } from "../data/sampleDirectory";
import {
  extractCreditsMeta,
  resolveAgentUrl,
  searchDirectory,
  type DirectorySearchHit,
} from "../lib/directoryClient";

const OUTPUT_MIME_OPTIONS = [
  { value: "", labelEn: "All output types", labelKo: "모든 출력 MIME" },
  { value: "text/plain", labelEn: "text/plain", labelKo: "text/plain" },
  { value: "text/markdown", labelEn: "text/markdown", labelKo: "text/markdown" },
  { value: "application/json", labelEn: "application/json", labelKo: "application/json" },
  { value: "text/x-diff", labelEn: "text/x-diff", labelKo: "text/x-diff" },
];

export function DirectoryPage() {
  const { t } = useLocale();
  const navigate = useNavigate();
  const { baseUrl, isUsingSampleData, dataSourceMode, connectionStatus, recordTrace } =
    useDirectory();

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [outputMime, setOutputMime] = useState("");
  const [limit, setLimit] = useState(30);

  const [hits, setHits] = useState<DirectorySearchHit[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);
  const [orderTarget, setOrderTarget] = useState<DirectorySearchHit | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();

    async function runSearch() {
      if (isUsingSampleData) {
        setHits(filterSampleHits({ q: debouncedQuery, output: outputMime, limit }));
        setSearchError(null);
        setLoading(false);
        return;
      }

      if (dataSourceMode === "live" && connectionStatus === "offline") {
        setHits([]);
        setSearchError(
          t(
            "Directory server is unreachable in strict live mode.",
            "실시간 전용 모드에서 디렉터리 서버에 연결할 수 없습니다.",
          ),
        );
        setLoading(false);
        return;
      }

      setLoading(true);
      setSearchError(null);

      try {
        const res = await searchDirectory(
          baseUrl,
          { q: debouncedQuery, output: outputMime, limit },
          { signal: controller.signal, onTrace: recordTrace },
        );
        if (!controller.signal.aborted) {
          setHits(res);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setHits([]);
          setSearchError(err instanceof Error ? err.message : "Search request failed");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void runSearch();
    return () => controller.abort();
  }, [
    baseUrl,
    debouncedQuery,
    outputMime,
    limit,
    isUsingSampleData,
    dataSourceMode,
    connectionStatus,
    recordTrace,
    t,
  ]);

  const copyCommand = async (hit: DirectorySearchHit) => {
    const targetUrl = resolveAgentUrl(hit.card, hit.hubUrl, hit.agent);
    const cmd = `axpace space add ${hit.agent} --runner remote-a2a --url ${targetUrl}`;
    const key = `${hit.hubId}:${hit.agent}`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard write errors
    }
  };

  return (
    <>
      <DirectoryStatusBanner />

      {/* Search & Filter Toolbar */}
      <div className="axd-toolbar">
        <div className="axd-field" style={{ flex: "2 1 260px" }}>
          <label htmlFor="dir-search-input">{t("Search query (q)", "검색어 (q)")}</label>
          <div className="axd-search-wrap">
            <Search size={15} className="axd-search-icon" />
            <input
              id="dir-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                "Search agent, skill, runner, or hub...",
                "에이전트, 스킬, 러너, 허브 이름 검색...",
              )}
              className="axd-input axd-input--search"
            />
          </div>
        </div>

        <div className="axd-field" style={{ flex: "1 1 170px" }}>
          <label htmlFor="dir-output-select">{t("Output MIME (output)", "출력 MIME (output)")}</label>
          <select
            id="dir-output-select"
            value={outputMime}
            onChange={(e) => setOutputMime(e.target.value)}
            className="axd-select"
          >
            {OUTPUT_MIME_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {t(opt.labelEn, opt.labelKo)}
              </option>
            ))}
          </select>
        </div>

        <div className="axd-field" style={{ flex: "0 1 110px" }}>
          <label htmlFor="dir-limit-select">{t("Limit (30)", "최대 결과")}</label>
          <select
            id="dir-limit-select"
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="axd-select"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={30}>30</option>
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 12.5,
          color: "var(--ink-2)",
        }}
      >
        <span>
          {loading
            ? t("Querying directory...", "디렉터리 조회 중...")
            : t(`${hits.length} agent cards matched`, `${hits.length}개의 Agent Card 검색됨`)}
        </span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 11.5 }}>
          GET /v1/search?limit={limit}
        </span>
      </div>

      {/* Error State */}
      {!loading && searchError && (
        <section className="axd-panel">
          <div className="axd-panel-body">
            <strong style={{ fontSize: 14 }}>{searchError}</strong>
            <p style={{ margin: 0, fontSize: 13, color: "var(--ink-2)" }}>
              {t(
                "Switch to Auto or Sample mode in the status banner above to preview the directory UI.",
                "상단 상태 배너에서 자동 또는 샘플 모드로 전환하면 프리뷰 데이터를 확인할 수 있습니다.",
              )}
            </p>
          </div>
        </section>
      )}

      {/* Empty State */}
      {!loading && !searchError && hits.length === 0 && (
        <section className="axd-panel">
          <div className="axd-panel-body">
            <strong style={{ fontSize: 14 }}>
              {t("No matching agents found", "조건에 맞는 에이전트가 없습니다")}
            </strong>
            <p style={{ margin: 0, fontSize: 13, color: "var(--ink-2)" }}>
              {t(
                "Try clearing the search query or selecting All output types.",
                "검색어를 지우거나 모든 출력 MIME 필터로 다시 조회해 보세요.",
              )}
            </p>
          </div>
        </section>
      )}

      {/* Agent Cards Grid */}
      {!loading && !searchError && hits.length > 0 && (
        <div className="axd-card-grid">
          {hits.map((hit) => {
            const cardKey = `${hit.hubId}:${hit.agent}`;
            const creditsMeta = extractCreditsMeta(hit.card);
            const good = hit.reputation?.good ?? 0;
            const bad = hit.reputation?.bad ?? 0;

            return (
              <article key={cardKey} className="axd-agent-card">
                <div style={{ display: "grid", gap: 10 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div className="axd-meta-row">
                        <h2
                          style={{
                            margin: 0,
                            fontFamily: "var(--font-mono)",
                            fontSize: 15.5,
                            fontWeight: 700,
                          }}
                        >
                          {hit.card.name || hit.agent}
                        </h2>
                        {creditsMeta.hasCredits && (
                          <span className="axd-pill axd-pill--emerald">
                            {creditsMeta.price > 0 ? `${creditsMeta.price} cr` : t("Free", "무료")}
                          </span>
                        )}
                        {creditsMeta.approval && (
                          <span className="axd-pill">{creditsMeta.approval}</span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedHubId(hit.hubId)}
                        style={{
                          marginTop: 5,
                          padding: 0,
                          border: "none",
                          background: "none",
                          fontFamily: "var(--font-mono)",
                          fontSize: 11.5,
                          color: "var(--ink-2)",
                          cursor: "pointer",
                          textAlign: "left",
                        }}
                      >
                        {hit.hubName ? `${hit.hubName} (${hit.hubId})` : hit.hubId}
                      </button>
                    </div>

                    <span className="axd-pill" style={{ flexShrink: 0 }}>
                      <ThumbsUp size={11} />
                      <span>{good}</span>
                      <span style={{ opacity: 0.4 }}>/</span>
                      <ThumbsDown size={11} />
                      <span>{bad}</span>
                    </span>
                  </div>

                  {hit.card.description && (
                    <p
                      style={{
                        margin: 0,
                        fontSize: 13.5,
                        color: "var(--ink-2)",
                        wordBreak: "keep-all",
                      }}
                    >
                      {hit.card.description}
                    </p>
                  )}

                  {hit.card.skills && hit.card.skills.length > 0 && (
                    <div className="axd-meta-row">
                      {hit.card.skills.map((skill) => (
                        <span key={skill.id} className="axd-pill axd-pill--cobalt" title={skill.description}>
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    paddingTop: 12,
                    borderTop: "1px solid var(--rule)",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <div className="axd-meta-row">
                    {(hit.card.defaultOutputModes ?? []).map((mode) => (
                      <span key={mode} className="axd-pill">
                        {mode}
                      </span>
                    ))}
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => setSelectedHubId(hit.hubId)}
                      className="axd-btn axd-btn--sm"
                    >
                      {t("Hub details", "허브 상세")}
                    </button>
                    <button
                      type="button"
                      onClick={() => void copyCommand(hit)}
                      className="axd-btn axd-btn--sm"
                    >
                      {copiedKey === cardKey ? <Check size={12} /> : <Copy size={12} />}
                      <span>
                        {copiedKey === cardKey ? t("Copied", "복사됨") : t("Connect CLI", "연결 명령")}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderTarget(hit)}
                      className="axd-btn axd-btn--sm axd-btn--primary"
                    >
                      <Send size={12} />
                      <span>{t("Hire Agent", "외주 의뢰")}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <HubDetailModal hubId={selectedHubId} onClose={() => setSelectedHubId(null)} />
      <OrderModal
        hit={orderTarget}
        onClose={() => setOrderTarget(null)}
        onCreated={() => navigate("/dashboard/orders")}
      />
    </>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, ShieldCheck } from "lucide-react";
import { DirectoryStatusBanner } from "../components/DirectoryStatusBanner";
import { HubControlPanel } from "../components/HubControlPanel";
import { HubDetailModal } from "../components/HubDetailModal";
import { useDirectory } from "../context/DirectoryContext";
import { useLocale } from "../context/LocaleContext";
import { sampleReputation, sampleSearchHits } from "../data/sampleDirectory";
import {
  getDirectoryReputation,
  searchDirectory,
  type DirectorySearchHit,
  type ReputationEntry,
} from "../lib/directoryClient";

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m ${seconds % 60}s`;
}

export function DashboardPage() {
  return <HubControlPanel />;
}

interface ChartPoint {
  label: string;
  latencyMs: number;
  endpoint: string;
}

const REFERENCE_POINTS: ChartPoint[] = [
  { label: "#1", latencyMs: 44, endpoint: "GET /healthz" },
  { label: "#2", latencyMs: 39, endpoint: "GET /v1/stats" },
  { label: "#3", latencyMs: 41, endpoint: "GET /v1/search" },
  { label: "#4", latencyMs: 36, endpoint: "GET /v1/reputation" },
  { label: "#5", latencyMs: 38, endpoint: "GET /v1/search" },
  { label: "#6", latencyMs: 35, endpoint: "GET /healthz" },
  { label: "#7", latencyMs: 40, endpoint: "GET /v1/stats" },
  { label: "#8", latencyMs: 37, endpoint: "GET /v1/search" },
];

const VIEW_W = 760;
const VIEW_H = 190;
const PAD_X = 12;
const PAD_TOP = 16;
const PAD_BOTTOM = 16;

export function TelemetryPage() {
  const { t } = useLocale();
  const {
    baseUrl,
    connectionStatus,
    effectiveHealth,
    effectiveStats,
    isUsingSampleData,
    dataSourceMode,
    apiLog,
    recordTrace,
  } = useDirectory();

  const [reputation, setReputation] = useState<ReputationEntry[]>([]);
  const [hits, setHits] = useState<DirectorySearchHit[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"rate" | "total" | "good">("rate");
  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      if (isUsingSampleData) {
        setReputation(sampleReputation);
        setHits(sampleSearchHits);
        setLoading(false);
        return;
      }

      if (dataSourceMode === "live" && connectionStatus === "offline") {
        setReputation([]);
        setHits([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const [repRes, searchRes] = await Promise.all([
          getDirectoryReputation(baseUrl, { signal: controller.signal, onTrace: recordTrace }),
          searchDirectory(
            baseUrl,
            { limit: 30 },
            { signal: controller.signal, onTrace: recordTrace },
          ),
        ]);
        if (!controller.signal.aborted) {
          setReputation(repRes);
          setHits(searchRes);
        }
      } catch {
        if (!controller.signal.aborted) {
          setReputation([]);
          setHits([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();
    return () => controller.abort();
  }, [baseUrl, isUsingSampleData, dataSourceMode, connectionStatus, recordTrace]);

  const sortedReputation = useMemo(() => {
    const copy = [...reputation];
    copy.sort((a, b) => {
      const totalA = a.good + a.bad;
      const totalB = b.good + b.bad;
      const rateA = totalA > 0 ? a.good / totalA : 0;
      const rateB = totalB > 0 ? b.good / totalB : 0;
      if (sortBy === "total") return totalB - totalA;
      if (sortBy === "good") return b.good - a.good;
      if (rateB !== rateA) return rateB - rateA;
      return totalB - totalA;
    });
    return copy;
  }, [reputation, sortBy]);

  const hubSummaries = useMemo(() => {
    const map = new Map<
      string,
      { hubId: string; hubName?: string; hubUrl: string; agentCount: number }
    >();
    for (const hit of hits) {
      const existing = map.get(hit.hubId);
      if (existing) {
        existing.agentCount += 1;
      } else {
        map.set(hit.hubId, {
          hubId: hit.hubId,
          hubName: hit.hubName,
          hubUrl: hit.hubUrl,
          agentCount: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [hits]);

  const usingLiveProbes = apiLog.length >= 2;
  const chartPoints: ChartPoint[] = useMemo(() => {
    if (!usingLiveProbes) return REFERENCE_POINTS;
    return apiLog
      .slice(0, 14)
      .reverse()
      .map((item, idx) => ({
        label: `#${idx + 1}`,
        latencyMs: Math.max(1, item.latencyMs),
        endpoint: item.endpoint,
      }));
  }, [apiLog, usingLiveProbes]);

  const avgLatency = useMemo(() => {
    if (chartPoints.length === 0) return 0;
    return Math.round(
      chartPoints.reduce((acc, pt) => acc + pt.latencyMs, 0) / chartPoints.length,
    );
  }, [chartPoints]);

  const coords = useMemo(() => {
    const values = chartPoints.map((c) => c.latencyMs);
    const maxV = Math.max(...values, 10) * 1.18;
    const minV = Math.max(0, Math.min(...values) * 0.65);
    const plotW = VIEW_W - PAD_X * 2;
    const plotH = VIEW_H - PAD_TOP - PAD_BOTTOM;
    return chartPoints.map((pt, i) => {
      const x =
        chartPoints.length === 1
          ? VIEW_W / 2
          : PAD_X + (i / (chartPoints.length - 1)) * plotW;
      const y = PAD_TOP + (1 - (pt.latencyMs - minV) / (maxV - minV || 1)) * plotH;
      return { x, y, pt };
    });
  }, [chartPoints]);

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1]!.x.toFixed(1)} ${
          VIEW_H - PAD_BOTTOM
        } L ${coords[0]!.x.toFixed(1)} ${VIEW_H - PAD_BOTTOM} Z`
      : "";

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg || coords.length === 0) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < coords.length; i++) {
      const dist = Math.abs(coords[i]!.x - relX);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    setHoverIdx(best);
  };

  const active = hoverIdx !== null ? coords[hoverIdx] : null;

  return (
    <>
      <DirectoryStatusBanner />

      {/* Top 4-KPI Strip */}
      <section className="axd-kpi-grid" aria-label={t("Directory metrics", "디렉터리 지표")}>
        <article className="axd-kpi-card">
          <span className="axd-kpi-label">{t("Active Hubs", "활성 허브")}</span>
          <strong className="axd-kpi-val">
            {effectiveStats?.hubs ?? effectiveHealth?.hubs ?? 0}
          </strong>
          <span className="axd-kpi-foot">
            {effectiveHealth?.status ?? "offline"} · {effectiveStats?.version ?? "v-"}
          </span>
        </article>

        <article className="axd-kpi-card">
          <span className="axd-kpi-label">{t("Registered Agents", "등록 에이전트")}</span>
          <strong className="axd-kpi-val">
            {effectiveStats?.agents ?? effectiveHealth?.agents ?? 0}
          </strong>
          <span className="axd-kpi-foot">/v1/stats</span>
        </article>

        <article className="axd-kpi-card">
          <span className="axd-kpi-label">{t("Directory Uptime", "가동 시간")}</span>
          <strong className="axd-kpi-val">
            {effectiveHealth ? formatUptime(effectiveHealth.uptimeSeconds) : "-"}
          </strong>
          <span className="axd-kpi-foot">/healthz</span>
        </article>

        <article className="axd-kpi-card">
          <span className="axd-kpi-label">{t("Heartbeat / Stale TTL", "등록 주기 / 만료")}</span>
          <strong className="axd-kpi-val">
            {effectiveStats ? `${effectiveStats.registerEverySeconds}s` : "-"}
          </strong>
          <span className="axd-kpi-foot">
            staleAfter {effectiveStats ? `${effectiveStats.staleAfterSeconds}s` : "-"}
          </span>
        </article>
      </section>

      {/* Interactive Pointer-Scrub Chart (Stageshow chart-scrub headline pattern) */}
      <section className="axd-panel" aria-label={t("Directory latency chart", "디렉터리 응답 지연 차트")}>
        <div className="axd-panel-head">
          <div>
            <div className="axd-panel-sub">
              {active
                ? `${active.pt.label} · ${active.pt.endpoint}`
                : usingLiveProbes
                  ? t(
                      "Recent Method A probe latencies · Scrub across the plot to inspect",
                      "최근 방법 A 프로브 응답 속도 · 차트 위로 포인터를 움직여 확인하세요",
                    )
                  : t(
                      "Reference latency baseline (waiting for live HTTP probes)",
                      "기준 응답 지연 그래프 (실시간 프로브 기록 시 자동 반영)",
                    )}
            </div>
            <strong
              style={{
                display: "block",
                marginTop: 4,
                fontSize: 26,
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {active ? `${active.pt.latencyMs} ms` : `${avgLatency} ms avg`}
            </strong>
          </div>

          <span className={`axd-pill ${usingLiveProbes ? "axd-pill--emerald" : "axd-pill--cobalt"}`}>
            <Activity size={11} />
            <span>
              {usingLiveProbes
                ? `${chartPoints.length} probes`
                : t("Sample baseline", "샘플 기준선")}
            </span>
          </span>
        </div>

        <div className="axd-panel-body">
          <div className="axd-chart-box">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              className="axd-chart-svg"
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setHoverIdx(null)}
            >
              <defs>
                <linearGradient id="axweb-tel-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1E4FD6" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#1E4FD6" stopOpacity="0" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75].map((ratio) => {
                const y = PAD_TOP + (VIEW_H - PAD_TOP - PAD_BOTTOM) * ratio;
                return (
                  <line
                    key={ratio}
                    x1={PAD_X}
                    x2={VIEW_W - PAD_X}
                    y1={y}
                    y2={y}
                    stroke="#DFE3EA"
                    strokeDasharray="3 4"
                  />
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#axweb-tel-area)" />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#1E4FD6"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {active && (
                <>
                  <line
                    x1={active.x}
                    x2={active.x}
                    y1={PAD_TOP}
                    y2={VIEW_H - PAD_BOTTOM}
                    stroke="#10131A"
                    strokeOpacity="0.28"
                    strokeWidth="1"
                  />
                  <circle
                    cx={active.x}
                    cy={active.y}
                    r="5.5"
                    fill="#1E4FD6"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                </>
              )}
            </svg>
          </div>
        </div>
      </section>

      {/* Main Two-Column Grid */}
      <div className="axd-two-col">
        {/* Reputation Leaderboard */}
        <section className="axd-panel">
          <div className="axd-panel-head">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ShieldCheck size={16} color="var(--cobalt)" />
              <h2 className="axd-panel-title">
                {t("Agent Reputation (/v1/reputation)", "에이전트 평판 집계 (/v1/reputation)")}
              </h2>
            </div>

            <div className="axd-seg">
              {(
                [
                  { id: "rate", en: "Approval %", ko: "긍정률" },
                  { id: "good", en: "Good", ko: "Good 순" },
                  { id: "total", en: "Volume", ko: "총 평가수" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className="axd-seg-btn"
                  data-active={sortBy === opt.id}
                >
                  {t(opt.en, opt.ko)}
                </button>
              ))}
            </div>
          </div>

          <div className="axd-table-wrap">
            {loading ? (
              <div className="axd-panel-body" style={{ color: "var(--ink-2)", fontSize: 13 }}>
                {t("Loading reputation...", "평판 데이터를 불러오는 중...")}
              </div>
            ) : sortedReputation.length === 0 ? (
              <div className="axd-panel-body" style={{ color: "var(--ink-2)", fontSize: 13 }}>
                {t("No reputation entries available.", "표시할 평판 데이터가 없습니다.")}
              </div>
            ) : (
              <table className="axd-table">
                <thead>
                  <tr>
                    <th>{t("Agent", "에이전트")}</th>
                    <th>{t("Hub", "허브")}</th>
                    <th style={{ textAlign: "right" }}>Good</th>
                    <th style={{ textAlign: "right" }}>Bad</th>
                    <th style={{ textAlign: "right" }}>{t("Approval", "신뢰도")}</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedReputation.map((entry) => {
                    const total = entry.good + entry.bad;
                    const pct = total > 0 ? Math.round((entry.good / total) * 100) : 0;
                    return (
                      <tr key={entry.key}>
                        <td style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>
                          {entry.agent}
                        </td>
                        <td>
                          {entry.hubId ? (
                            <button
                              type="button"
                              onClick={() => setSelectedHubId(entry.hubId!)}
                              style={{
                                border: "none",
                                background: "none",
                                padding: 0,
                                color: "var(--cobalt)",
                                fontWeight: 500,
                                cursor: "pointer",
                              }}
                            >
                              {entry.hubName ?? entry.hubId}
                            </button>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>
                          {entry.good}
                        </td>
                        <td
                          style={{
                            textAlign: "right",
                            fontFamily: "var(--font-mono)",
                            color: "var(--ink-2)",
                          }}
                        >
                          {entry.bad}
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <span className="axd-pill axd-pill--emerald">{pct}%</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Right Column: Connected Hubs + API Probe Log */}
        <div style={{ display: "grid", gap: 18 }}>
          <section className="axd-panel">
            <div className="axd-panel-head">
              <h2 className="axd-panel-title">{t("Discovered Hubs", "탐색된 허브 목록")}</h2>
              <span className="axd-pill">{hubSummaries.length}</span>
            </div>
            <div className="axd-queue-list">
              {hubSummaries.length === 0 ? (
                <div className="axd-panel-body" style={{ color: "var(--ink-2)", fontSize: 13 }}>
                  {t("No hubs listed.", "표시할 허브가 없습니다.")}
                </div>
              ) : (
                hubSummaries.map((hub) => (
                  <div
                    key={hub.hubId}
                    className="axd-queue-item"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                        {hub.hubName ?? hub.hubId}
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
                        {hub.hubUrl}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                      <span className="axd-pill">
                        {hub.agentCount} {t("agents", "에이전트")}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedHubId(hub.hubId)}
                        className="axd-btn axd-btn--sm"
                      >
                        {t("Inspect", "상세")}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="axd-panel">
            <div className="axd-panel-head">
              <h2 className="axd-panel-title">
                {t("Method A HTTP Probe Log", "방법 A HTTP 요청 로그")}
              </h2>
              <span className="axd-pill">{apiLog.length}</span>
            </div>
            <div className="axd-queue-list" style={{ maxHeight: 280, overflowY: "auto" }}>
              {apiLog.length === 0 ? (
                <div className="axd-panel-body" style={{ color: "var(--ink-2)", fontSize: 13 }}>
                  {t("No requests recorded yet.", "기록된 요청이 없습니다.")}
                </div>
              ) : (
                apiLog.map((item) => (
                  <div
                    key={item.id}
                    className="axd-queue-item"
                    style={{
                      padding: "10px 18px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      fontFamily: "var(--font-mono)",
                      fontSize: 11.5,
                    }}
                  >
                    <span
                      style={{
                        color: "var(--ink-2)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.endpoint}
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                      <span className={`axd-pill ${item.ok ? "axd-pill--emerald" : "axd-pill--amber"}`}>
                        {item.status}
                      </span>
                      <span style={{ color: "var(--ink-2)", width: 44, textAlign: "right" }}>
                        {item.latencyMs}ms
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      <HubDetailModal hubId={selectedHubId} onClose={() => setSelectedHubId(null)} />
    </>
  );
}

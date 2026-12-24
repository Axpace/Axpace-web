import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Check,
  Coins,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Lock,
  Plus,
  RefreshCw,
  Shield,
  ShieldAlert,
  Sliders,
  Trash2,
  X,
} from "lucide-react";
import { useLocale } from "../context/LocaleContext";
import { usePlatform } from "../context/PlatformContext";
import {
  claimWork,
  createSpace,
  decideApproval,
  deleteSpace,
  doneWork,
  downloadArtifact,
  failWork,
  getHubCreditBalance,
  getHubInfo,
  listApprovals,
  listSpaces,
  listTaskArtifacts,
  listTasks,
  listWork,
  publishSpace,
  subscribeHubEvents,
  unpublishSpace,
  type HubInfo,
  type HubTarget,
  type HubTaskRecord,
  type PendingApproval,
  type SpaceInfo,
  type SpacePublish,
  type TaskArtifactSummary,
  type WorkItem,
} from "../lib/hubClient";
import type { CreditBalance } from "../lib/platformClient";

const RUNNER_OPTIONS = [
  "claude",
  "codex",
  "agy",
  "gemini",
  "opencode",
  "cursor",
  "goose",
  "aider",
  "exec",
  "mailbox",
  "human",
  "remote-a2a",
  "remote-bridge",
  "echo",
];

const NATIVE_RESTRICT_RUNNERS = new Set([
  "claude",
  "codex",
  "agy",
  "mailbox",
  "human",
  "remote-a2a",
  "remote-bridge",
  "echo",
]);

export function HubControlPanel() {
  const { t } = useLocale();
  const {
    platformUrl,
    sessionToken,
    user,
    pairedHubs,
    grafanaUrl,
    setGrafanaUrl,
    localHubUrl,
    localHubToken,
    setLocalHubConfig,
    refreshSession,
  } = usePlatform();

  const [mode, setMode] = useState<"remote" | "local">(() =>
    user && pairedHubs.length > 0 ? "remote" : "local",
  );
  const [selectedHubId, setSelectedHubId] = useState<string>(() => pairedHubs[0]?.hubId ?? "");

  // Local hub config inputs
  const [localUrlInput, setLocalUrlInput] = useState(localHubUrl);
  const [localTokInput, setLocalTokInput] = useState(localHubToken);
  const [grafanaInput, setGrafanaInput] = useState(grafanaUrl);
  const [showSettings, setShowSettings] = useState(false);

  // Sync default selected hub when pairedHubs load
  useEffect(() => {
    if (pairedHubs.length > 0 && !pairedHubs.some((h) => h.hubId === selectedHubId)) {
      setSelectedHubId(pairedHubs[0].hubId);
    }
    if (user && pairedHubs.length > 0 && !localHubToken) {
      setMode("remote");
    }
  }, [pairedHubs, selectedHubId, user, localHubToken]);

  const target: HubTarget | null = useMemo(() => {
    if (mode === "local") {
      if (!localHubUrl.trim()) return null;
      return { mode: "local", baseUrl: localHubUrl, token: localHubToken };
    }
    if (!user || !selectedHubId) return null;
    return { mode: "remote", platformUrl, hubId: selectedHubId, sessionToken };
  }, [mode, localHubUrl, localHubToken, user, selectedHubId, platformUrl, sessionToken]);

  const [hubInfo, setHubInfo] = useState<HubInfo | null>(null);
  const [spaces, setSpaces] = useState<SpaceInfo[]>([]);
  const [approvals, setApprovals] = useState<PendingApproval[]>([]);
  const [workItems, setWorkItems] = useState<WorkItem[]>([]);
  const [tasks, setTasks] = useState<HubTaskRecord[]>([]);
  const [hubCredit, setHubCredit] = useState<CreditBalance | null>(null);
  const [sseConnected, setSseConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCmd, setCopiedCmd] = useState(false);

  // Create Space form state
  const [showCreateSpace, setShowCreateSpace] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRunner, setNewRunner] = useState("claude");
  const [newCwd, setNewCwd] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newDesc, setNewDesc] = useState("");

  // Publish modal state
  const [editingPublish, setEditingPublish] = useState<SpaceInfo | null>(null);
  const [pubSkill, setPubSkill] = useState("");
  const [pubTags, setPubTags] = useState("");
  const [pubPrice, setPubPrice] = useState(10);
  const [pubApproval, setPubApproval] = useState("manual");
  const [pubIsolation, setPubIsolation] = useState("process");
  const [pubImage, setPubImage] = useState("");

  // Action states
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [workResponses, setWorkResponses] = useState<Record<string, string>>({});
  const [artifactsByTask, setArtifactsByTask] = useState<Record<string, TaskArtifactSummary[]>>({});

  const loadHub = useCallback(async () => {
    if (!target) {
      setHubInfo(null);
      setSpaces([]);
      setApprovals([]);
      setWorkItems([]);
      setTasks([]);
      setHubCredit(null);
      return;
    }
    if (target.mode === "local" && !target.token) {
      setError(
        t(
          "Enter your local hub token (`axpace token`) to connect over loopback TCP.",
          "로컬 허브에 연결하려면 `axpace token` 값을 입력하세요.",
        ),
      );
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [info, spList, apList, wkList, tkList] = await Promise.all([
        getHubInfo(target),
        listSpaces(target),
        listApprovals(target),
        listWork(target, "pending").catch(() => []),
        listTasks(target, 15).catch(() => []),
      ]);
      setHubInfo(info);
      setSpaces(spList);
      setApprovals(apList);
      setWorkItems(wkList);
      setTasks(tkList);
      getHubCreditBalance(target)
        .then((b) => setHubCredit(b))
        .catch(() => setHubCredit(null));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect to hub");
      setHubInfo(null);
    } finally {
      setLoading(false);
    }
  }, [target, t]);

  useEffect(() => {
    void loadHub();
  }, [loadHub]);

  // Subscribe to SSE live events
  useEffect(() => {
    if (!target) return;
    if (target.mode === "local" && !target.token) return;
    return subscribeHubEvents(
      target,
      () => {
        void loadHub();
      },
      setSseConnected,
    );
  }, [target, loadHub]);

  const handleSaveLocal = (e: FormEvent) => {
    e.preventDefault();
    setLocalHubConfig(localUrlInput, localTokInput);
    setGrafanaUrl(grafanaInput);
    setShowSettings(false);
  };

  const handleCreateSpace = async (e: FormEvent) => {
    e.preventDefault();
    if (!target) return;
    setError(null);
    try {
      await createSpace(target, {
        name: newName.trim(),
        runner: newRunner,
        description: newDesc.trim() || undefined,
        cwd: newCwd.trim() || undefined,
        url: newUrl.trim() || undefined,
      });
      setNewName("");
      setNewCwd("");
      setNewUrl("");
      setNewDesc("");
      setShowCreateSpace(false);
      await loadHub();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create space failed");
    }
  };

  const openPublishEditor = (sp: SpaceInfo) => {
    setEditingPublish(sp);
    setPubSkill(sp.publish?.skill ?? sp.description ?? "");
    setPubTags((sp.publish?.tags ?? []).join(", "));
    setPubPrice(sp.publish ? sp.publish.price ?? 0 : 10);
    setPubApproval(sp.publish?.approval?.default ?? "manual");
    const defaultIso = NATIVE_RESTRICT_RUNNERS.has(sp.runner) ? "process" : "sandbox";
    setPubIsolation(sp.publish?.isolation?.mode ?? defaultIso);
    setPubImage(sp.publish?.isolation?.image ?? "");
  };

  const handleSavePublish = async (e: FormEvent) => {
    e.preventDefault();
    if (!target || !editingPublish) return;
    setError(null);
    const payload: SpacePublish = {
      skill: pubSkill.trim(),
      tags: pubTags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      price: Math.max(0, Math.floor(pubPrice)),
      approval: { default: pubApproval },
      isolation:
        pubIsolation === "process"
          ? undefined
          : {
              mode: pubIsolation,
              image: pubIsolation === "container" ? pubImage.trim() : undefined,
            },
    };
    try {
      await publishSpace(target, editingPublish.name, payload);
      setEditingPublish(null);
      await loadHub();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Publish failed");
    }
  };

  const handleUnpublish = async (name: string) => {
    if (!target) return;
    try {
      await unpublishSpace(target, name);
      await loadHub();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unpublish failed");
    }
  };

  const handleDeleteSpace = async (name: string) => {
    if (!target) return;
    try {
      await deleteSpace(target, name);
      await loadHub();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleDecide = async (taskId: string, action: "approve" | "reject") => {
    if (!target) return;
    try {
      await decideApproval(target, taskId, action, rejectReasons[taskId] ?? "");
      await loadHub();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Approval action failed");
    }
  };

  const handleLoadArtifacts = async (taskId: string) => {
    if (!target) return;
    try {
      const list = await listTaskArtifacts(target, taskId);
      setArtifactsByTask((prev) => ({ ...prev, [taskId]: list }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load artifacts");
    }
  };

  const handleDownloadArtifact = async (
    taskId: string,
    artId: string,
    partIndex: number,
    filename?: string,
  ) => {
    if (!target) return;
    try {
      const blob = await downloadArtifact(target, taskId, artId, partIndex);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename || `${artId}-${partIndex}.bin`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed");
    }
  };

  const copyCli = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1500);
  };

  return (
    <>
      {/* Connection & Control Target Panel */}
      <section className="axd-panel">
        <div className="axd-panel-body">
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
              <div className="axd-seg">
                <button
                  type="button"
                  onClick={() => setMode("remote")}
                  className="axd-seg-btn"
                  data-active={mode === "remote"}
                >
                  {t("Remote Paired Hub", "원격 연결 허브")}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("local")}
                  className="axd-seg-btn"
                  data-active={mode === "local"}
                >
                  {t("Local Loopback Hub", "로컬 허브 (127.0.0.1)")}
                </button>
              </div>

              {mode === "remote" && pairedHubs.length > 0 && (
                <select
                  value={selectedHubId}
                  onChange={(e) => setSelectedHubId(e.target.value)}
                  className="axd-select axd-select--sm"
                  style={{ width: "auto", minWidth: 200, fontFamily: "var(--font-mono)" }}
                >
                  {pairedHubs.map((h) => (
                    <option key={h.hubId} value={h.hubId}>
                      {h.name ? `${h.name} (${h.hubId})` : h.hubId}{" "}
                      {h.controlOnline ? "● online" : "○ offline"}
                    </option>
                  ))}
                </select>
              )}

              <span className={`axd-pill ${sseConnected ? "axd-pill--emerald" : ""}`}>
                <Activity size={11} />
                <span>{sseConnected ? "SSE Live" : t("Standby", "대기")}</span>
              </span>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
              {hubCredit !== null && (
                <span
                  className="axd-pill axd-pill--cobalt"
                  title={t(
                    `Free: ${hubCredit.freeBalance ?? hubCredit.balance} cr / Paid: ${hubCredit.paidBalance ?? 0} cr`,
                    `무료: ${hubCredit.freeBalance ?? hubCredit.balance} cr / 유료: ${hubCredit.paidBalance ?? 0} cr`,
                  )}
                >
                  <Coins size={11} />
                  <span>{hubCredit.balance} cr</span>
                </span>
              )}

              {grafanaUrl ? (
                <a
                  href={grafanaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="axd-btn axd-btn--sm"
                >
                  <span>{t("Open Grafana", "Grafana 열기")}</span>
                  <ExternalLink size={12} />
                </a>
              ) : null}

              <button
                type="button"
                onClick={() => setShowSettings((v) => !v)}
                className="axd-btn axd-btn--sm"
              >
                <Sliders size={12} />
                <span>{t("Connection & Grafana", "연결 · Grafana 설정")}</span>
              </button>

              <button
                type="button"
                onClick={() => void Promise.all([loadHub(), refreshSession()])}
                className="axd-btn axd-btn--sm"
              >
                <RefreshCw size={12} className={loading ? "axd-spin" : ""} />
                <span>{t("Refresh", "새로고침")}</span>
              </button>
            </div>
          </div>

          {(showSettings || (mode === "local" && !localHubToken)) && (
            <form
              onSubmit={handleSaveLocal}
              style={{
                paddingTop: 14,
                borderTop: "1px solid var(--rule)",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: 12,
                alignItems: "end",
              }}
            >
              <div className="axd-field">
                <label>{t("Local Hub TCP URL (--tcp)", "로컬 허브 TCP 주소 (--tcp)")}</label>
                <input
                  type="url"
                  value={localUrlInput}
                  onChange={(e) => setLocalUrlInput(e.target.value)}
                  placeholder="http://127.0.0.1:7777"
                  className="axd-input axd-input--sm"
                  style={{ fontFamily: "var(--font-mono)" }}
                />
              </div>
              <div className="axd-field">
                <label>{t("Local Hub Token (`axpace token`)", "로컬 허브 토큰 (`axpace token`)")}</label>
                <input
                  type="password"
                  value={localTokInput}
                  onChange={(e) => setLocalTokInput(e.target.value)}
                  placeholder="paste output of `axpace token`"
                  className="axd-input axd-input--sm"
                  style={{ fontFamily: "var(--font-mono)" }}
                />
              </div>
              <div className="axd-field">
                <label>{t("Grafana Dashboard URL", "Grafana 대시보드 URL")}</label>
                <input
                  type="url"
                  value={grafanaInput}
                  onChange={(e) => setGrafanaInput(e.target.value)}
                  placeholder="http://127.0.0.1:3000"
                  className="axd-input axd-input--sm"
                  style={{ fontFamily: "var(--font-mono)" }}
                />
              </div>
              <div>
                <button type="submit" className="axd-btn axd-btn--primary" style={{ width: "100%" }}>
                  {t("Save Settings", "설정 저장")}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {error && <div className="axd-alert-err">{error}</div>}

      {/* Onboarding Cards when no remote paired hub / signed out */}
      {mode === "remote" && (!user || pairedHubs.length === 0) && (
        <div className="axd-two-col axd-two-col--equal">
          <section className="axd-panel">
            <div className="axd-panel-head">
              <div>
                <h2 className="axd-panel-title">
                  {!user
                    ? t("Sign in to manage paired hubs remotely", "원격 허브 관리를 위해 로그인하세요")
                    : t("Pair your local CLI hub", "로컬 CLI 허브를 페어링하세요")}
                </h2>
                <p className="axd-panel-sub">
                  {!user
                    ? t(
                        "Connect your browser session to approve incoming jobs, edit Space isolation, and track artifacts.",
                        "로그인하면 웹 대시보드에서 Space 공개 설정, 승인 대기열, 산출물을 원격 관리할 수 있습니다.",
                      )
                    : t(
                        "Approve the 6-character code generated by `axpace login` in your terminal.",
                        "터미널에서 `axpace login`을 실행해 발급된 코드를 /activate에서 승인하세요.",
                      )}
                </p>
              </div>
            </div>

            <div className="axd-panel-body">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {!user ? (
                  <Link to="/login?next=/dashboard" className="axd-btn axd-btn--primary">
                    {t("Sign in to Axpace", "로그인하기")}
                  </Link>
                ) : (
                  <Link to="/activate" className="axd-btn axd-btn--primary">
                    {t("Enter Pairing Code", "페어링 코드 입력")}
                  </Link>
                )}
                <Link to="/dashboard/directory" className="axd-btn">
                  {t("Browse Public Directory", "공개 디렉터리 보기")}
                </Link>
              </div>
            </div>
          </section>

          <section className="axd-panel axd-panel--obsidian">
            <div className="axd-panel-head">
              <div>
                <h2 className="axd-panel-title" style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <Shield size={15} />
                  <span>{t("Outbound Relay Control Tunnel", "아웃바운드 릴레이 제어 터널")}</span>
                </h2>
                <p className="axd-panel-sub">
                  {t(
                    "Zero inbound ports needed. Private keys remain strictly on your host machine.",
                    "포트 포워딩 없이 개인키는 로컬에 둔 채 안전하게 웹 제어 터널만 연결합니다.",
                  )}
                </p>
              </div>
              <span className="axd-pill axd-pill--dark">
                <Lock size={11} />
                0 host sockets
              </span>
            </div>

            <div className="axd-panel-body">
              <pre className="axd-code-well">{`axpace login\naxpace serve --remote-control`}</pre>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "rgba(255,255,255,0.62)" }}>
                  Ed25519 TOFU · /c/{"{hubId}"}
                </span>
                <button
                  type="button"
                  onClick={() => copyCli("axpace login && axpace serve --remote-control")}
                  className="axd-btn axd-btn--sm axd-btn--dark-ghost"
                >
                  {copiedCmd ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedCmd ? t("Copied", "복사됨") : t("Copy CLI", "명령 복사")}</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Connected Hub View */}
      {hubInfo && (
        <>
          <section className="axd-kpi-grid" aria-label={t("Hub overview", "허브 요약")}>
            <article className="axd-kpi-card">
              <span className="axd-kpi-label">{t("Hub Balance", "허브 잔액")}</span>
              <strong className="axd-kpi-val">
                {hubCredit !== null ? `${hubCredit.balance} cr` : "-"}
              </strong>
              <span className="axd-kpi-foot">
                {hubCredit !== null
                  ? t(
                      `Free ${hubCredit.freeBalance ?? hubCredit.balance} cr${(hubCredit.paidBalance ?? 0) > 0 ? ` · Paid ${hubCredit.paidBalance} cr` : ""}`,
                      `무료 ${hubCredit.freeBalance ?? hubCredit.balance} cr${(hubCredit.paidBalance ?? 0) > 0 ? ` · 유료 ${hubCredit.paidBalance} cr` : ""}`,
                    )
                  : hubInfo.hubId}
              </span>
            </article>

            <article className="axd-kpi-card">
              <span className="axd-kpi-label">{t("Published Spaces", "공개 스페이스")}</span>
              <strong className="axd-kpi-val">
                {hubInfo.published?.length ?? 0} / {spaces.length}
              </strong>
              <span className="axd-kpi-foot">A2A v1.0 Spaces</span>
            </article>

            <article className="axd-kpi-card">
              <span className="axd-kpi-label">{t("Pending Approvals", "승인 대기 요청")}</span>
              <strong className="axd-kpi-val">{approvals.length}</strong>
              <span className="axd-kpi-foot">
                {t("Explicit gate before run", "소유자 확인 후 실행")}
              </span>
            </article>

            <article className="axd-kpi-card">
              <span className="axd-kpi-label">{t("Public Entrance", "공개 엔드포인트")}</span>
              <strong className="axd-kpi-val" style={{ fontSize: 14, fontFamily: "var(--font-mono)" }}>
                {hubInfo.publicUrl || t("Private only", "비공개")}
              </strong>
              <span className="axd-kpi-foot">
                {sseConnected ? "SSE streaming active" : "HTTP polling"}
              </span>
            </article>
          </section>

          <div className="axd-two-col">
            {/* Left: Approvals Queue + Spaces */}
            <div style={{ display: "grid", gap: 18 }}>
              <section className="axd-panel">
                <div className="axd-panel-head">
                  <div>
                    <h2 className="axd-panel-title">
                      {t("Incoming Outsourcing Approvals", "외부 외주 승인 대기열")}
                    </h2>
                    <p className="axd-panel-sub">
                      {t(
                        "Review requester prompt before running inside an isolated workdir.",
                        "외부 요청을 승인하기 전에 작업 프롬프트와 첨부 파일을 검토합니다.",
                      )}
                    </p>
                  </div>
                  <span className="axd-pill axd-pill--cobalt">{approvals.length}</span>
                </div>

                <div className="axd-queue-list">
                  {approvals.length === 0 ? (
                    <div className="axd-panel-body" style={{ color: "var(--ink-2)", fontSize: 13 }}>
                      {t(
                        "No incoming requests waiting for approval.",
                        "승인을 기다리는 외부 요청이 없습니다.",
                      )}
                    </div>
                  ) : (
                    approvals.map((ap) => (
                      <article key={ap.taskId} className="axd-queue-item">
                        <div className="axd-queue-top">
                          <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 600 }}>
                            {ap.agent} ← {ap.sender}
                          </div>
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--ink-2)" }}>
                            {new Date(ap.createdAt).toLocaleString()}
                          </span>
                        </div>

                        <p className="axd-queue-prompt">{ap.text}</p>

                        {ap.files && ap.files.length > 0 && (
                          <div className="axd-meta-row">
                            {ap.files.map((f) => (
                              <span key={f} className="axd-pill">
                                {f}
                              </span>
                            ))}
                          </div>
                        )}

                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                          <input
                            type="text"
                            value={rejectReasons[ap.taskId] ?? ""}
                            onChange={(e) =>
                              setRejectReasons((prev) => ({
                                ...prev,
                                [ap.taskId]: e.target.value,
                              }))
                            }
                            placeholder={t("Optional rejection reason...", "거절 사유 (선택)...")}
                            className="axd-input axd-input--sm"
                            style={{ flex: "1 1 160px" }}
                          />
                          <button
                            type="button"
                            onClick={() => void handleDecide(ap.taskId, "reject")}
                            className="axd-btn axd-btn--sm axd-btn--ghost-danger"
                          >
                            <X size={13} />
                            <span>{t("Reject", "거절")}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDecide(ap.taskId, "approve")}
                            className="axd-btn axd-btn--sm axd-btn--primary"
                          >
                            <Check size={13} />
                            <span>{t("Approve", "승인")}</span>
                          </button>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </section>

              {/* Spaces Management */}
              <section className="axd-panel">
                <div className="axd-panel-head">
                  <div>
                    <h2 className="axd-panel-title">
                      {t("Spaces & Outsourcing Settings", "스페이스 · 외주 공개 설정")}
                    </h2>
                    <p className="axd-panel-sub">
                      {t(
                        "Manage local runners, credit pricing, and publish states.",
                        "로컬 러너 등록 및 외주 공개·격리 모드를 관리합니다.",
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCreateSpace((v) => !v)}
                    className="axd-btn axd-btn--sm axd-btn--primary"
                  >
                    <Plus size={13} />
                    <span>{t("Add Space", "스페이스 추가")}</span>
                  </button>
                </div>

                {showCreateSpace && (
                  <form
                    onSubmit={handleCreateSpace}
                    style={{
                      padding: 18,
                      borderBottom: "1px solid var(--rule)",
                      background: "var(--paper)",
                      display: "grid",
                      gap: 10,
                    }}
                  >
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      <input
                        type="text"
                        required
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder={t("Space name (e.g. review)", "스페이스 이름 (예: review)")}
                        className="axd-input axd-input--sm"
                        style={{ fontFamily: "var(--font-mono)" }}
                      />
                      <select
                        value={newRunner}
                        onChange={(e) => setNewRunner(e.target.value)}
                        className="axd-select axd-select--sm"
                        style={{ fontFamily: "var(--font-mono)" }}
                      >
                        {RUNNER_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      <input
                        type="text"
                        value={newCwd}
                        onChange={(e) => setNewCwd(e.target.value)}
                        placeholder={t("Working folder (optional)", "작업 폴더 경로 (선택)")}
                        className="axd-input axd-input--sm"
                        style={{ fontFamily: "var(--font-mono)" }}
                      />
                      <input
                        type="text"
                        value={newDesc}
                        onChange={(e) => setNewDesc(e.target.value)}
                        placeholder={t("Description", "설명")}
                        className="axd-input axd-input--sm"
                      />
                    </div>
                    {newRunner === "remote-a2a" && (
                      <input
                        type="url"
                        required
                        value={newUrl}
                        onChange={(e) => setNewUrl(e.target.value)}
                        placeholder="https://agent.example.com"
                        className="axd-input axd-input--sm"
                        style={{ fontFamily: "var(--font-mono)" }}
                      />
                    )}
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => setShowCreateSpace(false)}
                        className="axd-btn axd-btn--sm"
                      >
                        {t("Cancel", "취소")}
                      </button>
                      <button type="submit" className="axd-btn axd-btn--sm axd-btn--primary">
                        {t("Create Space", "생성")}
                      </button>
                    </div>
                  </form>
                )}

                <div className="axd-queue-list">
                  {spaces.map((sp) => (
                    <div key={sp.name} className="axd-queue-item">
                      <div className="axd-queue-top">
                        <div className="axd-meta-row">
                          <strong style={{ fontFamily: "var(--font-mono)", fontSize: 14 }}>
                            {sp.name}
                          </strong>
                          <span className="axd-pill">{sp.runner}</span>
                          {sp.publish ? (
                            <span className="axd-pill axd-pill--emerald">
                              <Globe size={11} />
                              {sp.publish.price ? `${sp.publish.price} cr` : t("Public", "공개")} ·{" "}
                              {sp.publish.approval?.default || "manual"}
                            </span>
                          ) : (
                            <span className="axd-pill">
                              <Lock size={11} />
                              {t("Private", "비공개")}
                            </span>
                          )}
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <button
                            type="button"
                            onClick={() => openPublishEditor(sp)}
                            className="axd-btn axd-btn--sm"
                          >
                            {sp.publish ? t("Edit Publish", "공개 설정") : t("Publish", "외주 공개")}
                          </button>
                          {sp.publish && (
                            <button
                              type="button"
                              onClick={() => void handleUnpublish(sp.name)}
                              className="axd-btn axd-btn--sm"
                            >
                              {t("Unpublish", "비공개")}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleDeleteSpace(sp.name)}
                            className="axd-btn axd-btn--sm axd-btn--ghost-danger"
                            title={t("Delete space", "스페이스 삭제")}
                            aria-label={t("Delete space", "스페이스 삭제")}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {sp.description && (
                        <div style={{ fontSize: 13, color: "var(--ink-2)" }}>{sp.description}</div>
                      )}
                      {sp.cwd && (
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--ink-3)" }}>
                          {sp.cwd}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right: Mailbox Work + Tasks & Artifacts + Obsidian Isolation Summary */}
            <div style={{ display: "grid", gap: 18 }}>
              <section className="axd-panel">
                <div className="axd-panel-head">
                  <h2 className="axd-panel-title">
                    {t("Mailbox & Human Work Queue", "메일함 · 사람 직접 응답 대기열")}
                  </h2>
                  <span className="axd-pill">{workItems.length}</span>
                </div>

                <div className="axd-queue-list">
                  {workItems.length === 0 ? (
                    <div className="axd-panel-body" style={{ color: "var(--ink-2)", fontSize: 13 }}>
                      {t(
                        "No pending mailbox/human work items.",
                        "대기 중인 메일함/직접 응답 작업이 없습니다.",
                      )}
                    </div>
                  ) : (
                    workItems.map((item) => (
                      <div key={item.taskId} className="axd-queue-item">
                        <div className="axd-queue-top">
                          <strong style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>
                            {item.space} ({item.status})
                          </strong>
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--ink-2)" }}>
                            {item.from}
                          </span>
                        </div>
                        <p className="axd-queue-prompt">{item.text}</p>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          <input
                            type="text"
                            value={workResponses[item.taskId] ?? ""}
                            onChange={(e) =>
                              setWorkResponses((prev) => ({
                                ...prev,
                                [item.taskId]: e.target.value,
                              }))
                            }
                            placeholder={t("Response / question...", "응답 내용...")}
                            className="axd-input axd-input--sm"
                            style={{ flex: "1 1 130px" }}
                          />
                          <button
                            type="button"
                            onClick={() => void claimWork(target!, item.taskId).then(() => loadHub())}
                            className="axd-btn axd-btn--sm"
                          >
                            {t("Claim", "수령")}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void doneWork(
                                target!,
                                item.taskId,
                                workResponses[item.taskId] ?? "",
                              ).then(() => loadHub())
                            }
                            className="axd-btn axd-btn--sm axd-btn--primary"
                          >
                            {t("Done", "완료")}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void failWork(
                                target!,
                                item.taskId,
                                workResponses[item.taskId] || "failed",
                              ).then(() => loadHub())
                            }
                            className="axd-btn axd-btn--sm axd-btn--ghost-danger"
                          >
                            {t("Fail", "실패")}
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
                    {t("Recent Tasks & Artifacts", "최근 작업 & 결과 파일")}
                  </h2>
                  <span className="axd-pill">{tasks.length}</span>
                </div>

                <div className="axd-queue-list" style={{ maxHeight: 380, overflowY: "auto" }}>
                  {tasks.length === 0 ? (
                    <div className="axd-panel-body" style={{ color: "var(--ink-2)", fontSize: 13 }}>
                      {t("No tasks recorded yet.", "기록된 작업이 없습니다.")}
                    </div>
                  ) : (
                    tasks.map((rec) => {
                      const arts = artifactsByTask[rec.task.id];
                      return (
                        <div key={rec.task.id} className="axd-queue-item" style={{ padding: "12px 18px" }}>
                          <div className="axd-queue-top">
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12.5, fontWeight: 600 }}>
                              {rec.space} · {rec.task.id.slice(0, 12)}
                            </span>
                            <span className="axd-pill">{rec.task.status.state}</span>
                          </div>

                          {rec.task.artifacts && rec.task.artifacts.length > 0 && (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                              {!arts ? (
                                <button
                                  type="button"
                                  onClick={() => void handleLoadArtifacts(rec.task.id)}
                                  className="axd-btn axd-btn--sm"
                                >
                                  {t("Inspect artifacts", "결과 파일 보기")} ({rec.task.artifacts.length})
                                </button>
                              ) : (
                                arts.map((art) =>
                                  art.parts.map((p) => (
                                    <button
                                      key={`${art.id}-${p.index}`}
                                      type="button"
                                      onClick={() =>
                                        void handleDownloadArtifact(
                                          rec.task.id,
                                          art.id,
                                          p.index,
                                          p.filename || art.name,
                                        )
                                      }
                                      className="axd-btn axd-btn--sm"
                                    >
                                      <Download size={12} />
                                      <span>{p.filename || art.name || art.id}</span>
                                    </button>
                                  )),
                                )
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              <section className="axd-panel axd-panel--obsidian">
                <div className="axd-panel-head">
                  <div>
                    <h2 className="axd-panel-title" style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <Shield size={15} />
                      <span>{t("Relay & OS Isolation", "릴레이 · 샌드박스 격리")}</span>
                    </h2>
                    <p className="axd-panel-sub">
                      {t(
                        "Remote requests run in ~/.axpace/work without owner socket access.",
                        "외부 요청은 소켓 및 AXPACE_* 환경변수가 제거된 전용 디렉터리에서 실행됩니다.",
                      )}
                    </p>
                  </div>
                  <span className="axd-pill axd-pill--dark">
                    <Lock size={11} />
                    0 host sockets
                  </span>
                </div>
                <div className="axd-panel-body">
                  <pre className="axd-code-well">axpace serve --remote-control</pre>
                </div>
              </section>
            </div>
          </div>
        </>
      )}

      {/* Publish Settings Modal */}
      {editingPublish && (
        <div
          className="axd-backdrop"
          onClick={() => setEditingPublish(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="axd-modal" onClick={(e) => e.stopPropagation()}>
            <div className="axd-modal-head">
              <strong style={{ fontSize: 15, fontFamily: "var(--font-mono)" }}>
                {t("Publish:", "외주 공개:")} {editingPublish.name}
              </strong>
              <button
                type="button"
                onClick={() => setEditingPublish(null)}
                className="axd-btn axd-btn--sm"
                aria-label={t("Close", "닫기")}
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleSavePublish}>
              <div className="axd-modal-body">
                <div className="axd-field">
                  <label>{t("Skill summary", "에이전트 스킬 요약")}</label>
                  <input
                    type="text"
                    required
                    value={pubSkill}
                    onChange={(e) => setPubSkill(e.target.value)}
                    className="axd-input"
                  />
                </div>

                <div className="axd-field">
                  <label>{t("Tags (comma separated)", "태그 (쉼표 구분)")}</label>
                  <input
                    type="text"
                    value={pubTags}
                    onChange={(e) => setPubTags(e.target.value)}
                    placeholder="review, go, security"
                    className="axd-input"
                    style={{ fontFamily: "var(--font-mono)" }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="axd-field">
                    <label>{t("Credits per task (0 = free)", "요청당 크레딧 (0 = 무료)")}</label>
                    <input
                      type="number"
                      min={0}
                      value={pubPrice}
                      onChange={(e) => setPubPrice(Number(e.target.value))}
                      className="axd-input"
                      style={{ fontFamily: "var(--font-mono)" }}
                    />
                  </div>
                  <div className="axd-field">
                    <label>{t("Approval policy", "승인 방식")}</label>
                    <select
                      value={pubApproval}
                      onChange={(e) => setPubApproval(e.target.value)}
                      className="axd-select"
                      style={{ fontFamily: "var(--font-mono)" }}
                    >
                      <option value="manual">manual</option>
                      <option value="auto">auto</option>
                      <option value="deny">deny</option>
                    </select>
                  </div>
                </div>

                <div className="axd-field">
                  <label>{t("Isolation mode", "격리 모드")}</label>
                  <select
                    value={pubIsolation}
                    onChange={(e) => setPubIsolation(e.target.value)}
                    className="axd-select"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    <option value="process">process</option>
                    <option value="sandbox">sandbox</option>
                    <option value="container">container</option>
                  </select>
                  {!NATIVE_RESTRICT_RUNNERS.has(editingPublish.runner) &&
                    pubIsolation === "process" && (
                      <div
                        className="axd-pill axd-pill--amber"
                        style={{ height: "auto", padding: "6px 10px", marginTop: 4 }}
                      >
                        <ShieldAlert size={13} />
                        <span>
                          {t(
                            `${editingPublish.runner} requires sandbox or container isolation when published.`,
                            `${editingPublish.runner} 러너는 외부 공개 시 sandbox 또는 container 격리가 필수입니다.`,
                          )}
                        </span>
                      </div>
                    )}
                </div>

                {pubIsolation === "container" && (
                  <div className="axd-field">
                    <label>{t("Container image", "컨테이너 이미지")}</label>
                    <input
                      type="text"
                      required
                      value={pubImage}
                      onChange={(e) => setPubImage(e.target.value)}
                      placeholder="axpace-sandbox:latest"
                      className="axd-input"
                      style={{ fontFamily: "var(--font-mono)" }}
                    />
                  </div>
                )}
              </div>

              <div className="axd-modal-foot">
                <button
                  type="button"
                  onClick={() => setEditingPublish(null)}
                  className="axd-btn"
                >
                  {t("Cancel", "취소")}
                </button>
                <button type="submit" className="axd-btn axd-btn--primary">
                  {t("Save & Publish", "저장 및 공개")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

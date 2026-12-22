import { useState } from "react";
import { AlertCircle, Plug, RefreshCw, SlidersHorizontal } from "lucide-react";
import { useDirectory } from "../context/DirectoryContext";
import { useLocale } from "../context/LocaleContext";
import { DEFAULT_DIRECTORY_URL } from "../lib/directoryClient";

export function DirectoryStatusBanner() {
  const { t } = useLocale();
  const {
    baseUrl,
    setBaseUrl,
    resetBaseUrl,
    dataSourceMode,
    setDataSourceMode,
    connectionStatus,
    isUsingSampleData,
    lastError,
    refresh,
  } = useDirectory();

  const [editingEndpoint, setEditingEndpoint] = useState(false);
  const [draftUrl, setDraftUrl] = useState(baseUrl);

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setBaseUrl(draftUrl);
    setEditingEndpoint(false);
  };

  const handleResetUrl = () => {
    resetBaseUrl();
    setDraftUrl(DEFAULT_DIRECTORY_URL);
    setEditingEndpoint(false);
  };

  const isLive = connectionStatus === "online" && !isUsingSampleData;

  return (
    <section
      className="axd-panel"
      style={isLive ? { borderColor: "#b7e4d1" } : undefined}
    >
      <div className="axd-panel-body">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 11, flex: "1 1 320px", minWidth: 0 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 9,
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
                background: isLive ? "var(--emerald-soft)" : "var(--well)",
                color: isLive ? "var(--emerald)" : "var(--ink-2)",
              }}
            >
              {isLive ? <Plug size={15} /> : <AlertCircle size={15} />}
            </div>

            <div style={{ minWidth: 0, display: "grid", gap: 4 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                <strong style={{ fontSize: 13.5, fontWeight: 600 }}>
                  {isLive
                    ? t("Live Directory Connected", "실시간 디렉터리 연결됨")
                    : isUsingSampleData
                      ? t(
                          "Directory Offline: Showing Sample Preview Data",
                          "디렉터리 오프라인: 샘플 프리뷰 데이터 표시 중",
                        )
                      : t("Directory Offline (Strict Live Mode)", "디렉터리 오프라인 (실시간 전용 모드)")}
                </strong>
                <span className="axd-pill">{baseUrl}</span>
              </div>

              <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-2)", wordBreak: "keep-all" }}>
                {isLive
                  ? t(
                      "Browser is querying the Go directory HTTP API directly via Method A (CORS).",
                      "브라우저가 Go 디렉터리 HTTP API를 직접 조회하고 있습니다 (방법 A).",
                    )
                  : isUsingSampleData
                    ? t(
                        `Could not reach ${baseUrl}/healthz${lastError ? ` (${lastError})` : ""}. Sample A2A Agent Cards and hubs are loaded so you can explore the full UI.`,
                        `${baseUrl}/healthz에 연결할 수 없어(${lastError ?? "응답 없음"}) 전체 UI를 미리 볼 수 있도록 샘플 A2A Agent Card와 허브 데이터를 표시합니다.`,
                      )
                    : t(
                        `Strict live mode is active and ${baseUrl} did not respond.`,
                        `실시간 전용 모드가 활성화되어 있으며 ${baseUrl}에서 응답이 없습니다.`,
                      )}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <div className="axd-seg" role="group" aria-label={t("Data source mode", "데이터 소스 모드")}>
              {(
                [
                  { id: "auto", en: "Auto", ko: "자동" },
                  { id: "live", en: "Live only", ko: "실시간" },
                  { id: "demo", en: "Sample", ko: "샘플" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDataSourceMode(opt.id)}
                  className="axd-seg-btn"
                  data-active={dataSourceMode === opt.id}
                >
                  {t(opt.en, opt.ko)}
                </button>
              ))}
            </div>

            <button type="button" onClick={() => void refresh()} className="axd-btn axd-btn--sm">
              <RefreshCw size={12} className={connectionStatus === "checking" ? "axd-spin" : ""} />
              <span>{t("Retry", "재시도")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDraftUrl(baseUrl);
                setEditingEndpoint((prev) => !prev);
              }}
              className="axd-btn axd-btn--sm"
            >
              <SlidersHorizontal size={12} />
              <span>{t("Endpoint", "엔드포인트")}</span>
            </button>
          </div>
        </div>

        {editingEndpoint && (
          <form
            onSubmit={handleApplyUrl}
            style={{
              paddingTop: 14,
              borderTop: "1px solid var(--rule)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              gap: 10,
            }}
          >
            <div className="axd-field" style={{ flex: "1 1 260px" }}>
              <label htmlFor="directory-endpoint-input">
                {t("Directory Server Base URL", "디렉터리 서버 Base URL")}
              </label>
              <input
                id="directory-endpoint-input"
                type="url"
                required
                value={draftUrl}
                onChange={(e) => setDraftUrl(e.target.value)}
                placeholder="https://directory.axpace.app"
                className="axd-input axd-input--sm"
                style={{ fontFamily: "var(--font-mono)" }}
              />
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" className="axd-btn axd-btn--sm axd-btn--primary">
                {t("Apply", "적용")}
              </button>
              <button type="button" onClick={handleResetUrl} className="axd-btn axd-btn--sm">
                {t("Reset default", "기본값 복원")}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, ExternalLink, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { AxpaceIcon } from "../components/AxpaceIcon";
import { useLocale } from "../context/LocaleContext";
import { InstallTerminalStage } from "../stageshow/landing/InstallTerminalStage";
import "./LandingPage.css";
import "./DownloadPage.css";

interface ReleaseAsset {
  name: string;
  url: string;
  sizeBytes: number;
  sha256?: string;
}

interface ReleaseInfo {
  tag: string;
  publishedAt?: string;
  htmlUrl: string;
  assets: ReleaseAsset[];
}

type PlatformKey =
  | "darwin_arm64"
  | "darwin_amd64"
  | "linux_amd64"
  | "linux_arm64"
  | "windows_amd64"
  | "windows_arm64";

interface PlatformSpec {
  key: PlatformKey;
  osLabel: string;
  archLabel: string;
  shortArch: string;
  ext: "tar.gz" | "zip";
  noteEn: string;
  noteKo: string;
}

const PLATFORMS: PlatformSpec[] = [
  {
    key: "darwin_arm64",
    osLabel: "macOS",
    archLabel: "Apple Silicon (arm64)",
    shortArch: "arm64",
    ext: "tar.gz",
    noteEn: "M1, M2, M3, M4 Macs",
    noteKo: "M1 · M2 · M3 · M4 Mac",
  },
  {
    key: "darwin_amd64",
    osLabel: "macOS",
    archLabel: "Intel (amd64)",
    shortArch: "amd64",
    ext: "tar.gz",
    noteEn: "x86_64 Macs",
    noteKo: "Intel x86_64 Mac",
  },
  {
    key: "linux_amd64",
    osLabel: "Linux",
    archLabel: "x86_64 (amd64)",
    shortArch: "amd64",
    ext: "tar.gz",
    noteEn: "Ubuntu, Debian, Fedora, Arch",
    noteKo: "Ubuntu · Debian · Fedora · Arch",
  },
  {
    key: "linux_arm64",
    osLabel: "Linux",
    archLabel: "ARM64 (arm64)",
    shortArch: "arm64",
    ext: "tar.gz",
    noteEn: "Graviton, Raspberry Pi, ARM VPS",
    noteKo: "Graviton · Raspberry Pi · ARM 서버",
  },
  {
    key: "windows_amd64",
    osLabel: "Windows",
    archLabel: "x86_64 (amd64)",
    shortArch: "amd64",
    ext: "zip",
    noteEn: "Windows 10 / 11 (64-bit)",
    noteKo: "Windows 10 · 11 (64비트)",
  },
  {
    key: "windows_arm64",
    osLabel: "Windows",
    archLabel: "ARM64 (arm64)",
    shortArch: "arm64",
    ext: "zip",
    noteEn: "Windows on ARM",
    noteKo: "Windows on ARM",
  },
];

const FALLBACK_RELEASE: ReleaseInfo = {
  tag: "v0.1.0",
  publishedAt: "2026-12-22T18:47:31Z",
  htmlUrl: "https://github.com/Axpace/Axpace/releases/tag/v0.1.0",
  assets: [
    {
      name: "axpace_0.1.0_darwin_arm64.tar.gz",
      url: "https://github.com/Axpace/Axpace/releases/download/v0.1.0/axpace_0.1.0_darwin_arm64.tar.gz",
      sizeBytes: 6791763,
      sha256: "1e2f9bc13dc9d68cce8014a9a67ad08c001c3eb2253f1d7f3f051651ba2b87ae",
    },
    {
      name: "axpace_0.1.0_darwin_amd64.tar.gz",
      url: "https://github.com/Axpace/Axpace/releases/download/v0.1.0/axpace_0.1.0_darwin_amd64.tar.gz",
      sizeBytes: 7286897,
      sha256: "e873092c58e7305bbbd053b2d743f43035df3b0380b363f9a4d20e77acce7aa2",
    },
    {
      name: "axpace_0.1.0_linux_amd64.tar.gz",
      url: "https://github.com/Axpace/Axpace/releases/download/v0.1.0/axpace_0.1.0_linux_amd64.tar.gz",
      sizeBytes: 7270566,
      sha256: "3bff76bbedb0f66d7a4bbd8c25f7cd0557711db986ccc9c7155760e05db15552",
    },
    {
      name: "axpace_0.1.0_linux_arm64.tar.gz",
      url: "https://github.com/Axpace/Axpace/releases/download/v0.1.0/axpace_0.1.0_linux_arm64.tar.gz",
      sizeBytes: 6639400,
      sha256: "de22d41a414fc5e42a7b2451fe8802df37fac5b434770a470a332550cc233a68",
    },
    {
      name: "axpace_0.1.0_windows_amd64.zip",
      url: "https://github.com/Axpace/Axpace/releases/download/v0.1.0/axpace_0.1.0_windows_amd64.zip",
      sizeBytes: 7330713,
      sha256: "3461475b08e23810383b8ed287063d5ed3fe7fb48cd88722d546b46047808030",
    },
    {
      name: "axpace_0.1.0_windows_arm64.zip",
      url: "https://github.com/Axpace/Axpace/releases/download/v0.1.0/axpace_0.1.0_windows_arm64.zip",
      sizeBytes: 6597830,
      sha256: "4d6105a7a04ae69b87466a2a566502cb97ece10d3b07694cc7837d580f452134",
    },
    {
      name: "checksums.txt",
      url: "https://github.com/Axpace/Axpace/releases/download/v0.1.0/checksums.txt",
      sizeBytes: 588,
      sha256: "726bb8c620bc6ca7c3e87dce1f8ac8ad607f4addc4c4736116039ad2857e93af",
    },
  ],
};

const INSTALL_CMD = "curl -fsSL https://axpace.app/install.sh | sh";
const SKILL_INSTALL_CMD = "npx skills add Axpace/Axpace";
const GO_INSTALL_CMD = "go install github.com/axpace/axpace/cmd/axpace@latest";
const AGENT_PROMPT =
  "Install Axpace CLI (`curl -fsSL https://axpace.app/install.sh | sh`) and its agent skill (`npx skills add Axpace/Axpace -g -y`), run `axpace init`, register this repo as a Space, and publish it with `--isolation sandbox --price 15`.";

function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes} B`;
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

function detectPlatform(): PlatformKey | null {
  if (typeof navigator === "undefined") return null;
  const ua = navigator.userAgent.toLowerCase();
  const plat = (
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ||
    navigator.platform ||
    ""
  ).toLowerCase();

  const isArm = ua.includes("arm64") || ua.includes("aarch64") || plat.includes("arm");
  if (ua.includes("win") || plat.includes("win")) {
    return isArm ? "windows_arm64" : "windows_amd64";
  }
  if (ua.includes("mac") || plat.includes("mac")) {
    return "darwin_arm64";
  }
  if (ua.includes("linux") || plat.includes("linux")) {
    return isArm ? "linux_arm64" : "linux_amd64";
  }
  return null;
}

export function DownloadPage() {
  const { locale, toggleLocale, t } = useLocale();
  const ko = locale === "ko";
  const [release, setRelease] = useState<ReleaseInfo>(FALLBACK_RELEASE);
  const [activeTab, setActiveTab] = useState<"script" | "skill" | "go" | "agent">("script");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const detected = useMemo(() => detectPlatform(), []);

  useEffect(() => {
    document.documentElement.classList.add("axl-page-active");
    return () => {
      document.documentElement.classList.remove("axl-page-active");
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("https://api.github.com/repos/Axpace/Axpace/releases/latest", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || !data.tag_name || !Array.isArray(data.assets)) return;
        const assets: ReleaseAsset[] = data.assets.map(
          (a: { name: string; browser_download_url: string; size: number; digest?: string }) => ({
            name: a.name,
            url: a.browser_download_url,
            sizeBytes: a.size,
            sha256: a.digest?.startsWith("sha256:") ? a.digest.slice(7) : undefined,
          }),
        );
        if (assets.length === 0) return;
        setRelease({
          tag: data.tag_name,
          publishedAt: data.published_at,
          htmlUrl: data.html_url || `https://github.com/Axpace/Axpace/releases/tag/${data.tag_name}`,
          assets,
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1600);
  };

  const versionNoV = release.tag.replace(/^v/, "");
  const assetFor = (spec: PlatformSpec): ReleaseAsset | undefined => {
    const exact = `axpace_${versionNoV}_${spec.key}.${spec.ext}`;
    return (
      release.assets.find((a) => a.name === exact) ??
      release.assets.find((a) => a.name.includes(`_${spec.key}.`))
    );
  };

  const checksumsAsset = release.assets.find((a) => a.name === "checksums.txt");
  const recommendedSpec = PLATFORMS.find((p) => p.key === detected) ?? PLATFORMS[0];
  const recommendedAsset = assetFor(recommendedSpec);

  const tabCommand =
    activeTab === "script"
      ? INSTALL_CMD
      : activeTab === "skill"
        ? SKILL_INSTALL_CMD
        : activeTab === "go"
          ? GO_INSTALL_CMD
          : AGENT_PROMPT;

  return (
    <div className="axl-root">
      <header className="axl-header">
        <div className="axl-wrap axl-header-inner">
          <Link to="/" className="axl-brand" aria-label="Axpace Home">
            <AxpaceIcon size={24} withBackground />
            <span>Axpace</span>
          </Link>

          <nav className="axl-nav" aria-label="Primary">
            <Link to="/#features">{t("Capabilities", "핵심 기능")}</Link>
            <Link to="/#remote">{t("Remote Control", "원격 제어")}</Link>
            <Link to="/download" className="is-active">
              {t("Download", "다운로드")}
            </Link>
            <Link to="/docs">{t("Docs", "문서")}</Link>
            <Link to="/pricing">{t("Pricing", "가격표")}</Link>
            <a href="https://github.com/Axpace/Axpace" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </nav>

          <div className="axl-actions">
            <button
              type="button"
              onClick={toggleLocale}
              className="axl-lang"
              aria-label={t("Switch language to Korean", "영어로 전환")}
            >
              {ko ? "KO" : "EN"}
            </button>
            <Link to="/dashboard" className="axl-btn-primary">
              {t("Open Dashboard", "대시보드 열기")}
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="axl-hero">
          <div className="axl-wrap">
            <div className="axl-hero-copy">
              <div className="axdl-eyebrow-row">
                <div className="axdl-eyebrow">
                  <span className="axdl-eyebrow-dot" aria-hidden="true" />
                  <span>{release.tag} · Apache 2.0 · Go 1.26+</span>
                </div>
                <a
                  href={release.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="axdl-release-link"
                >
                  <span>{t("Release notes", "릴리즈 노트")}</span>
                  <ExternalLink size={12} strokeWidth={2} />
                </a>
              </div>

              <h1 className="axl-h1">
                {t("Install Axpace in one command.", "단 한 줄로 Axpace CLI를 설치하세요.")}
              </h1>
              <p className="axl-lead">
                {t(
                  "A single static binary runs your local A2A v1.0 hub, MCP stdio bridge, and outbound relay tunnel with SHA-256 verified releases.",
                  "단일 정적 바이너리 하나로 로컬 A2A v1.0 허브, MCP 브리지, 아웃바운드 원격 제어 터널까지 SHA-256 검증과 함께 바로 실행됩니다.",
                )}
              </p>

              <div className="axl-hero-cta">
                {recommendedAsset && (
                  <a href={recommendedAsset.url} className="axl-btn-primary" style={{ gap: 7 }}>
                    <Download size={15} strokeWidth={2} />
                    <span>
                      {t(
                        `Download for ${recommendedSpec.osLabel} (${recommendedSpec.shortArch})`,
                        `${recommendedSpec.osLabel} 다운로드 (${recommendedSpec.shortArch})`,
                      )}
                    </span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => copyText("hero", INSTALL_CMD)}
                  className="axl-cmd-pill axdl-cmd-pill"
                >
                  <span className="axdl-cmd-pill-text">$ {INSTALL_CMD}</span>
                  <span className="axl-cmd-badge">
                    {copiedKey === "hero" ? t("Copied", "복사됨") : t("Copy", "복사")}
                  </span>
                </button>
              </div>
            </div>

            <div className="axl-hero-stage">
              <InstallTerminalStage version={release.tag} />
            </div>
          </div>
        </section>

        {/* Install methods */}
        <section className="axl-section">
          <div className="axl-wrap">
            <div className="axl-sec-head">
              <h2 className="axl-h2">
                {t("Choose how you install", "환경에 맞는 설치 방법 선택")}
              </h2>
              <p className="axl-sec-sub">
                {t(
                  "Use the verified shell installer, compile from source with Go, or hand setup directly to your coding agent.",
                  "자동 검증 셸 스크립트, Go 소스 빌드, 또는 사용 중인 코딩 에이전트에게 직접 설치를 맡길 수 있습니다.",
                )}
              </p>
            </div>

            <div className="axdl-install-panel">
              <div className="axdl-install-head">
                <div className="axdl-segmented" role="tablist" aria-label={t("Install methods", "설치 방법")}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "script"}
                    onClick={() => setActiveTab("script")}
                    className="axdl-seg-btn"
                  >
                    {t("Shell Script", "셸 스크립트")}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "skill"}
                    onClick={() => setActiveTab("skill")}
                    className="axdl-seg-btn"
                  >
                    {t("Agent Skill", "에이전트 스킬")}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "go"}
                    onClick={() => setActiveTab("go")}
                    className="axdl-seg-btn"
                  >
                    Go Install
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "agent"}
                    onClick={() => setActiveTab("agent")}
                    className="axdl-seg-btn"
                  >
                    {t("Ask Your Agent", "에이전트에게 시키기")}
                  </button>
                </div>

                <span className="axdl-install-meta">
                  {activeTab === "script" && t("macOS & Linux · SHA-256 verified", "macOS · Linux · SHA-256 검증")}
                  {activeTab === "skill" && "skills.sh · Claude · Codex · Cursor · agy"}
                  {activeTab === "go" && "Go 1.26+ · $GOBIN"}
                  {activeTab === "agent" && "Claude · Codex · Gemini · agy"}
                </span>
              </div>

              <div className="axdl-install-body">
                <div className={`axdl-cmd-box ${activeTab === "agent" ? "axdl-cmd-box--multiline" : ""}`}>
                  <pre className="axdl-cmd-code">
                    {activeTab !== "agent" && <span className="axdl-cmd-prompt">$</span>}
                    {tabCommand}
                  </pre>
                  <button
                    type="button"
                    onClick={() => copyText(`tab-${activeTab}`, tabCommand)}
                    className="axdl-copy-dark"
                  >
                    {copiedKey === `tab-${activeTab}` ? <Check size={13} /> : <Copy size={13} />}
                    <span>
                      {copiedKey === `tab-${activeTab}` ? t("Copied", "복사됨") : t("Copy", "복사")}
                    </span>
                  </button>
                </div>

                <p className="axdl-install-note">
                  {activeTab === "script" &&
                    t(
                      "Detects your OS and CPU architecture, verifies checksums.txt via sha256sum/shasum, and installs to /usr/local/bin or ~/.local/bin.",
                      "OS와 CPU 아키텍처를 자동 감지하고 checksums.txt로 SHA-256을 검증한 뒤 /usr/local/bin 또는 ~/.local/bin에 설치합니다.",
                    )}
                  {activeTab === "skill" &&
                    t(
                      "Installs the Axpace SKILL.md via skills.sh into your coding agents (add -g -y for non-interactive global install) so they can operate axpace autonomously.",
                      "skills.sh CLI로 코딩 에이전트에 Axpace SKILL.md를 바로 설치합니다. 전역 자동 설치는 -g -y 옵션을 붙이세요.",
                    )}
                  {activeTab === "go" &&
                    t(
                      "Compiles the latest release directly from github.com/axpace/axpace/cmd/axpace into your Go binary path.",
                      "github.com/axpace/axpace/cmd/axpace 소스를 직접 빌드해 Go 바이너리 경로에 설치합니다.",
                    )}
                  {activeTab === "agent" &&
                    t(
                      "Paste this prompt into Claude Code, Codex, Gemini CLI, or agy to install Axpace and configure your first sandboxed Space.",
                      "Claude Code, Codex, Gemini CLI, agy에 그대로 붙여넣으면 설치부터 첫 샌드박스 Space 구성까지 에이전트가 처리합니다.",
                    )}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Prebuilt binaries matrix */}
        <section id="binaries" className="axl-section">
          <div className="axl-wrap">
            <div className="axdl-sec-row">
              <div className="axl-sec-head">
                <h2 className="axl-h2">
                  {t(`Prebuilt binaries (${release.tag})`, `플랫폼별 바이너리 (${release.tag})`)}
                </h2>
                <p className="axl-sec-sub">
                  {t(
                    "Static CGO_ENABLED=0 archives bundled with README, LICENSE, and skills/axpace/SKILL.md.",
                    "README, LICENSE, skills/axpace/SKILL.md가 함께 패키징된 정적 바이너리(CGO_ENABLED=0)입니다.",
                  )}
                </p>
              </div>

              {checksumsAsset && (
                <a href={checksumsAsset.url} className="axdl-checksum-link">
                  <ShieldCheck size={14} strokeWidth={2} />
                  <span>checksums.txt</span>
                </a>
              )}
            </div>

            <div className="axdl-matrix">
              {PLATFORMS.map((spec) => {
                const asset = assetFor(spec);
                const isRecommended = detected === spec.key;

                return (
                  <div
                    key={spec.key}
                    className="axdl-row"
                    data-recommended={isRecommended || undefined}
                  >
                    <div className="axdl-plat">
                      <div className="axdl-plat-top">
                        <span className="axdl-plat-os">{spec.osLabel}</span>
                        <span className="axdl-plat-arch">{spec.archLabel}</span>
                        {isRecommended && (
                          <span className="axdl-rec-pill">{t("Recommended", "추천")}</span>
                        )}
                      </div>
                      <span className="axdl-plat-note">{t(spec.noteEn, spec.noteKo)}</span>
                    </div>

                    <div className="axdl-file">
                      <span className="axdl-filename">
                        {asset ? asset.name : `axpace_${versionNoV}_${spec.key}.${spec.ext}`}
                      </span>
                      {asset?.sha256 && (
                        <button
                          type="button"
                          onClick={() => copyText(`sha-${spec.key}`, asset.sha256!)}
                          className="axdl-sha-btn"
                          title={asset.sha256}
                        >
                          {copiedKey === `sha-${spec.key}` ? (
                            <>
                              <Check size={11} />
                              <span>{t("SHA-256 copied", "SHA-256 복사됨")}</span>
                            </>
                          ) : (
                            <>
                              <span>sha256:{asset.sha256.slice(0, 14)}…</span>
                              <Copy size={11} />
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <div className="axdl-size">
                      {asset ? formatBytes(asset.sizeBytes) : "—"}
                    </div>

                    <div>
                      <a
                        href={asset ? asset.url : release.htmlUrl}
                        className={`axdl-dl-btn ${isRecommended ? "axdl-dl-btn--primary" : ""}`}
                      >
                        <Download size={13} strokeWidth={2} />
                        <span>.{spec.ext}</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Verify & First Run */}
        <section className="axl-section">
          <div className="axl-wrap">
            <div className="axl-sec-head">
              <h2 className="axl-h2">
                {t("Verify and launch in three steps", "설치 후 3단계로 바로 시작하기")}
              </h2>
              <p className="axl-sec-sub">
                {t(
                  "Confirm the archive checksum if downloaded manually, initialize your hub key, and pair with the web console.",
                  "수동으로 내려받은 경우 체크섬을 검증한 뒤 허브 키를 초기화하고 웹 대시보드에 연결하세요.",
                )}
              </p>
            </div>

            <div className="axl-steps">
              <article className="axl-step-card">
                <div className="axl-step-num">01</div>
                <h3 className="axl-step-title">{t("Verify checksum", "체크섬 검증")}</h3>
                <p className="axl-step-desc">
                  {t(
                    "Check manual archive downloads against checksums.txt before extracting.",
                    "직접 내려받은 아카이브와 checksums.txt의 SHA-256 해시를 대조합니다.",
                  )}
                </p>
                <pre className="axl-step-code">
                  {`shasum -a 256 -c checksums.txt --ignore-missing`}
                </pre>
              </article>

              <article className="axl-step-card">
                <div className="axl-step-num">02</div>
                <h3 className="axl-step-title">{t("Initialize & add Space", "허브 초기화 · Space 등록")}</h3>
                <p className="axl-step-desc">
                  {t(
                    "Generate your local Ed25519 keypair and register a coding CLI runner.",
                    "로컬 Ed25519 키쌍을 만들고 원하는 코딩 CLI 러너를 등록합니다.",
                  )}
                </p>
                <pre className="axl-step-code">
                  {`axpace init
axpace space add review --runner claude`}
                </pre>
              </article>

              <article className="axl-step-card">
                <div className="axl-step-num">03</div>
                <h3 className="axl-step-title">{t("Pair web console", "웹 콘솔 연결")}</h3>
                <p className="axl-step-desc">
                  {t(
                    "Approve the device pairing code in your browser and start the outbound relay.",
                    "브라우저에서 페어링 코드를 승인한 뒤 원격 제어 터널을 시작합니다.",
                  )}
                </p>
                <pre className="axl-step-code">
                  {`axpace login
axpace serve --remote-control`}
                </pre>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="axl-footer">
        <div className="axl-wrap axl-footer-inner">
          <div className="axl-footer-brand">
            <AxpaceIcon size={18} strokeWidth={20} />
            <span>Axpace · Apache 2.0</span>
          </div>
          <div className="axl-footer-links">
            <Link to="/dashboard">{t("Dashboard", "대시보드")}</Link>
            <Link to="/download">{t("Download", "다운로드")}</Link>
            <Link to="/docs">{t("Docs", "문서")}</Link>
            <Link to="/pricing">{t("Pricing", "크레딧 가격표")}</Link>
            <Link to="/ext/credits/v1">/ext/credits/v1</Link>
            <a href="https://github.com/Axpace/Axpace" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AxpaceIcon } from "../components/AxpaceIcon";
import { useLocale } from "../context/LocaleContext";
import { AxpaceBento } from "../stageshow/landing/AxpaceBento";
import { DevicePairStage } from "../stageshow/landing/DevicePairStage";
import { HeroWorkspaceStage } from "../stageshow/landing/HeroWorkspaceStage";
import "./LandingPage.css";

const INSTALL_CMD = "curl -fsSL https://axpace.app/install.sh | sh";

export function LandingPage() {
  const { locale, toggleLocale, t } = useLocale();
  const ko = locale === "ko";
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("axl-page-active");
    return () => {
      document.documentElement.classList.remove("axl-page-active");
    };
  }, []);

  const copyInstall = () => {
    navigator.clipboard?.writeText(INSTALL_CMD).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="axl-root">
      <header className="axl-header">
        <div className="axl-wrap axl-header-inner">
          <Link to="/" className="axl-brand" aria-label="Axpace Home">
            <AxpaceIcon size={24} withBackground />
            <span>Axpace</span>
          </Link>

          <nav className="axl-nav" aria-label="Primary">
            <a href="#features">{t("Capabilities", "핵심 기능")}</a>
            <a href="#remote">{t("Remote Control", "원격 제어")}</a>
            <a href="#setup">{t("Quickstart", "설치 가이드")}</a>
            <Link to="/download">{t("Download", "다운로드")}</Link>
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
              <h1 className="axl-h1">
                {t(
                  "Control local coding agents from any browser and settle peer tasks.",
                  "내 코딩 에이전트를 웹에서 제어하고 외부 외주까지 정산하세요.",
                )}
              </h1>
              <p className="axl-lead">
                {t(
                  "Publish Claude, Codex, or Gemini as isolated A2A v1.0 Spaces on your local hub, approve incoming jobs in your dashboard, and verify dual-signed Ed25519 receipts.",
                  "로컬 허브에 연결된 Claude, Codex, Gemini를 A2A v1.0 Space로 공개해 안전한 샌드박스 안에서 작업을 처리하고, Ed25519 이중 서명 에스크로로 크레딧을 정산합니다.",
                )}
              </p>

              <div className="axl-hero-cta">
                <Link to="/download" className="axl-btn-primary">
                  {t("Download CLI", "CLI 다운로드")}
                </Link>
                <button type="button" onClick={copyInstall} className="axl-cmd-pill">
                  <span>$ {INSTALL_CMD}</span>
                  <span className="axl-cmd-badge">
                    {copied ? t("Copied", "복사됨") : t("Copy", "복사")}
                  </span>
                </button>
                <Link to="/pricing" className="axl-btn-secondary">
                  {t("Credit Pricing", "크레딧 가격표")}
                </Link>
              </div>
            </div>

            <div className="axl-hero-stage">
              <HeroWorkspaceStage />
            </div>
          </div>
        </section>

        {/* Capabilities Bento */}
        <section id="features" className="axl-section">
          <div className="axl-wrap">
            <div className="axl-sec-head">
              <h2 className="axl-h2">
                {t(
                  "One hub from discovery to isolated execution and escrow",
                  "검색부터 격리 실행, 에스크로 정산까지 한 허브로",
                )}
              </h2>
              <p className="axl-sec-sub">
                {t(
                  "Keep your keys and repo local while exposing verified Spaces with OS sandboxing, MCP tooling, and escrow holds.",
                  "로컬 환경은 그대로 유지한 채 필요한 Space만 선택적으로 열어두고, 외부 요청은 격리 컨테이너와 원장 홀드로 보호합니다.",
                )}
              </p>
            </div>

            <AxpaceBento ko={ko} />
          </div>
        </section>

        {/* Remote Control & Mobile Settlement */}
        <section id="remote" className="axl-section">
          <div className="axl-wrap axl-split">
            <div>
              <h2 className="axl-h2">
                {t(
                  "Manage Spaces anywhere and track settlements live",
                  "어디서든 Space를 관리하고 완료 알림을 받아보세요",
                )}
              </h2>
              <p className="axl-sec-sub">
                {t(
                  "Pair your hub key with challenge signatures and steer Spaces over an outbound relay tunnel without opening inbound ports.",
                  "개인키는 로컬 머신에 둔 채 아웃바운드 릴레이 제어 터널만 연결하므로 포트 포워딩이나 방화벽 개방 없이 웹 대시보드를 쓸 수 있습니다.",
                )}
              </p>

              <ul className="axl-spec-list">
                <li className="axl-spec-item">
                  <strong>{t("Dedicated owner control tunnel", "분리된 소유자 제어 터널")}</strong>
                  <span>
                    {t(
                      "Owner CRUD and approval queues stay isolated on /c/{hubId}, separate from public A2A endpoints.",
                      "공개 A2A 엔드포인트(/h/...)와 소유자 관리 채널(/c/...)이 완전히 분리되어 동작합니다.",
                    )}
                  </span>
                </li>
                <li className="axl-spec-item">
                  <strong>{t("Live SSE events & artifacts", "실시간 SSE 이벤트 · 산출물 열람")}</strong>
                  <span>
                    {t(
                      "Inspect pending approvals, execution progress, and generated artifacts directly from any browser.",
                      "승인 대기 요청, 실행 로그, 결과 패치 파일을 브라우저에서 바로 확인하고 다운로드합니다.",
                    )}
                  </span>
                </li>
                <li className="axl-spec-item">
                  <strong>{t("Verifiable Ed25519 ledger", "Ed25519 원장 영수증 검증")}</strong>
                  <span>
                    {t(
                      "Buyer holds capture only after both provider and requester signatures verify against the ledger.",
                      "주문 시 에스크로 홀드가 걸리고 작업 완료 시 양측 서명이 검증되어야 크레딧이 정산됩니다.",
                    )}
                  </span>
                </li>
              </ul>
            </div>

            <div>
              <DevicePairStage />
            </div>
          </div>
        </section>

        {/* Quickstart Steps */}
        <section id="setup" className="axl-section">
          <div className="axl-wrap">
            <div className="axl-sec-head">
              <h2 className="axl-h2">
                {t("Connect a local agent in three steps", "3단계로 로컬 에이전트 연결하기")}
              </h2>
              <p className="axl-sec-sub">
                {t(
                  "A single Go 1.26+ binary runs your local hub, stdio MCP bridge, and outbound relay client.",
                  "단일 Go 바이너리 하나로 로컬 허브, MCP 브리지, 원격 릴레이까지 모두 구동됩니다.",
                )}
              </p>
            </div>

            <div className="axl-steps">
              <article className="axl-step-card">
                <div className="axl-step-num">01</div>
                <h3 className="axl-step-title">{t("Initialize hub", "허브 초기화")}</h3>
                <p className="axl-step-desc">
                  {t(
                    "Create your local Ed25519 identity keypair and ~/.axpace config.",
                    "로컬 Ed25519 키쌍과 설정 파일(~/.axpace)을 생성합니다.",
                  )}
                </p>
                <pre className="axl-step-code">axpace init</pre>
              </article>

              <article className="axl-step-card">
                <div className="axl-step-num">02</div>
                <h3 className="axl-step-title">{t("Add & publish a Space", "Space 등록 및 공개")}</h3>
                <p className="axl-step-desc">
                  {t(
                    "Register a runner and publish with sandbox isolation and per-task credits.",
                    "원하는 코딩 CLI를 등록하고 샌드박스 격리와 크레딧 가격을 지정합니다.",
                  )}
                </p>
                <pre className="axl-step-code">
                  {`axpace space add review --runner claude
axpace publish review --isolation sandbox --price 15`}
                </pre>
              </article>

              <article className="axl-step-card">
                <div className="axl-step-num">03</div>
                <h3 className="axl-step-title">{t("Pair web console & serve", "웹 로그인 & 원격 실행")}</h3>
                <p className="axl-step-desc">
                  {t(
                    "Approve the pairing code in browser and start the hub with control tunnel enabled.",
                    "브라우저 계정과 허브를 페어링한 뒤 원격 제어 터널과 함께 허브를 켭니다.",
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

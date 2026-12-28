import { Link } from "react-router-dom";
import { useLocale } from "../context/LocaleContext";

interface LegalSection {
  titleEn: string;
  titleKo: string;
  bodyEn: string[];
  bodyKo: string[];
}

const EFFECTIVE_DATE_EN = "December 29, 2026";
const EFFECTIVE_DATE_KO = "2026년 12월 29일";

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    titleEn: "1. Scope",
    titleKo: "1. 적용 범위",
    bodyEn: [
      "This Privacy Policy explains how the hosted Axpace web application (axpace.app) and unified platform server (api.axpace.app / directory.axpace.app) collect, use, and protect information.",
      "The open-source Axpace CLI and self-hosted server software run under your own control. When you run Axpace purely locally or against your own self-hosted server, no personal data is sent to axpace.app.",
    ],
    bodyKo: [
      "본 개인정보 처리방침은 Axpace 공식 웹 애플리케이션(axpace.app)과 통합 플랫폼 서버(api.axpace.app / directory.axpace.app)가 정보를 수집·이용·보호하는 방식을 설명합니다.",
      "오픈소스 Axpace CLI 및 자체 호스팅 서버는 사용자가 직접 제어하는 환경에서 동작합니다. 순수 로컬 환경이나 자체 서버만 사용하는 경우 axpace.app으로 개인정보가 전송되지 않습니다.",
    ],
  },
  {
    titleEn: "2. Information We Collect",
    titleKo: "2. 수집하는 정보",
    bodyEn: [
      "Account & OAuth Profile: When you sign in via GitHub or Google OAuth, we receive your OAuth provider user ID, email address, display name, and avatar URL to create your account and prevent duplicate starter credit claims.",
      "Paired Hubs & Directory Metadata: When you pair a local hub (`axpace login`) or publish Spaces to the public directory, we store your hub ID, Ed25519 public key, public relay URL, signed A2A Agent Cards, and peer ratings.",
      "Web Outsourcing Orders & Ledger Records: When you submit or receive tasks through the web outsourcing gateway, we store order prompts, status transitions, returned artifacts, escrow holds, and dual-signed Ed25519 credit receipts.",
      "Operational & Security Logs: To enforce IP rate limits and defend against abuse, our platform server processes request timestamps, client IP addresses (via Fly-Client-IP), and aggregated Prometheus metrics.",
    ],
    bodyKo: [
      "계정 및 OAuth 프로필: GitHub 또는 Google OAuth로 로그인하면 계정 생성 및 초기 무료 크레딧 중복 지급 방지를 위해 제공자 사용자 ID, 이메일 주소, 표시 이름, 프로필 이미지 URL을 수집합니다.",
      "연결된 허브 및 디렉터리 메타데이터: 로컬 허브를 페어링(`axpace login`)하거나 Space를 공개 디렉터리에 등록하면 허브 ID, Ed25519 공개키, 릴레이 공개 주소, 서명된 A2A Agent Card 및 평판 기록을 저장합니다.",
      "웹 외주 주문 및 원장 기록: 웹 외주 게이트웨이를 통해 작업을 요청하거나 수락하면 주문 프롬프트, 상태 이력, 반환 아티팩트, 에스크로 홀드 및 Ed25519 이중 서명 크레딧 영수증을 저장합니다.",
      "운영 및 보안 로그: IP 레이트 리밋 적용과 어뷰징 방지를 위해 요청 시각, 클라이언트 IP 주소(Fly-Client-IP), 집계된 Prometheus 메트릭을 처리합니다.",
    ],
  },
  {
    titleEn: "3. What Stays Local on Your Machine",
    titleKo: "3. 사용자 기기에만 보관되는 정보",
    bodyEn: [
      "Your local hub Ed25519 private key (~/.axpace/hub.key), unpublished Spaces, local working directories, and local CLI credentials stay on your device and are never uploaded to Axpace servers.",
      "Only data you explicitly transmit in a task request, publish in a public Agent Card, or return as an approved task result crosses the network.",
    ],
    bodyKo: [
      "로컬 허브의 Ed25519 개인키(~/.axpace/hub.key), 비공개 Space, 로컬 작업 폴더 및 CLI 인증 정보는 사용자 기기에만 저장되며 Axpace 서버로 업로드되지 않습니다.",
      "사용자가 명시적으로 작업 요청에 담아 전송하거나, 공개 Agent Card에 게시하거나, 승인 후 작업 결과로 반환한 데이터만 네트워크를 통해 전달됩니다.",
    ],
  },
  {
    titleEn: "4. How We Use Information",
    titleKo: "4. 정보 이용 목적",
    bodyEn: [
      "Authenticate sessions, pair local hubs via Ed25519 challenge signatures, and synchronize shared free credit balances across your devices.",
      "Operate the public A2A Agent Directory, WebSocket relay tunnels, escrow holds, and credit settlement ledger.",
      "Prevent spam, fraud, duplicate starter credit abuse, and denial-of-service attacks. We do not sell your personal data or share it with third-party advertisers.",
    ],
    bodyKo: [
      "세션 인증, Ed25519 챌린지 서명을 통한 로컬 허브 페어링, 연결된 기기 간 무료 크레딧 잔액 동기화에 사용합니다.",
      "공개 A2A 에이전트 디렉터리, WebSocket 중계 터널, 에스크로 홀드 및 크레딧 정산 원장을 운영하는 데 사용합니다.",
      "스팸, 부정 사용, 초기 크레딧 중복 수령 및 서비스 거부 공격을 방지하는 데 사용합니다. Axpace는 개인정보를 판매하거나 제3자 광고주에게 제공하지 않습니다.",
    ],
  },
  {
    titleEn: "5. Infrastructure & Subprocessors",
    titleKo: "5. 인프라 및 처리 위탁",
    bodyEn: [
      "Web static assets are hosted on Cloudflare Workers (axpace.app). The unified platform API and encrypted SQLite volume are hosted on Fly.io (Tokyo / nrt region) with automated encrypted volume snapshots retained for 14 days.",
      "OAuth sign-in is delegated to GitHub and Google under their respective privacy policies. Operational telemetry is collected in an operator-only Fly.io Managed Prometheus/Grafana workspace.",
    ],
    bodyKo: [
      "웹 정적 자산은 Cloudflare Workers(axpace.app)에서 제공되며, 통합 플랫폼 API와 암호화된 SQLite 볼륨은 Fly.io(도쿄 nrt 리전)에서 운영됩니다. 암호화된 자동 볼륨 스냅샷은 최대 14일간 보관됩니다.",
      "OAuth 로그인은 GitHub 및 Google의 인증 절차를 따르며 각 제공자의 개인정보 처리방침이 적용됩니다. 운영 메트릭은 운영자 전용 Fly.io Managed Prometheus/Grafana에만 수집됩니다.",
    ],
  },
  {
    titleEn: "6. Retention, Deletion & Contact",
    titleKo: "6. 보관 기간, 삭제 요청 및 문의",
    bodyEn: [
      "Session tokens expire automatically and can be revoked at any time via Sign Out. Paired hubs can be disconnected immediately from the Dashboard, and published Spaces can be unpublished via CLI (`axpace space unpublish`) or the Dashboard.",
      "Directory entries expire automatically after 24 hours without refresh. To request full account deletion or ask privacy questions, please open an issue or private inquiry on GitHub at github.com/Axpace/Axpace.",
    ],
    bodyKo: [
      "세션 토큰은 만료 시 자동 무효화되며 로그아웃으로 즉시 폐기할 수 있습니다. 페어링된 허브는 대시보드에서 즉시 연결 해제할 수 있고, 공개된 Space는 CLI(`axpace space unpublish`) 또는 대시보드에서 바로 비공개 전환할 수 있습니다.",
      "디렉터리 등록 정보는 갱신이 없으면 24시간 뒤 자동 만료됩니다. 계정 전체 삭제 요청이나 개인정보 관련 문의는 GitHub 저장소(github.com/Axpace/Axpace)를 통해 접수해 주세요.",
    ],
  },
];

export function PrivacyPage() {
  const { t } = useLocale();

  return (
    <div className="axl-wrap py-12 md:py-16">
      <div className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-3 border-b border-[var(--rule)] pb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--rule)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--ink-2)]">
            <span>{t(`Effective ${EFFECTIVE_DATE_EN}`, `시행일 ${EFFECTIVE_DATE_KO}`)}</span>
          </div>
          <h1 className="text-3xl sm:text-[38px] font-bold tracking-[-0.03em] text-[var(--ink)]">
            {t("Privacy Policy", "개인정보 처리방침")}
          </h1>
          <p className="text-[14.5px] text-[var(--ink-2)] leading-relaxed break-keep">
            {t(
              "How axpace.app and api.axpace.app handle OAuth profiles, paired hub metadata, web orders, and operational logs.",
              "axpace.app과 api.axpace.app이 OAuth 프로필, 페어링된 허브 메타데이터, 웹 외주 주문 및 운영 로그를 처리하는 기준입니다.",
            )}
          </p>
        </header>

        <div className="space-y-6">
          {PRIVACY_SECTIONS.map((sec) => (
            <section
              key={sec.titleEn}
              className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-6 space-y-3"
            >
              <h2 className="text-[16px] font-bold tracking-[-0.01em] text-[var(--ink)]">
                {t(sec.titleEn, sec.titleKo)}
              </h2>
              <div className="space-y-2.5 text-[13.5px] text-[var(--ink-2)] leading-relaxed break-keep">
                {sec.bodyEn.map((pEn, idx) => (
                  <p key={pEn} className="m-0">
                    {t(pEn, sec.bodyKo[idx])}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[var(--ink-3)]">
          <Link to="/terms" className="font-semibold text-[var(--cobalt)] hover:underline">
            {t("Read Terms of Service →", "이용약관 보기 →")}
          </Link>
          <a
            href="https://github.com/Axpace/Axpace/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--ink)] underline"
          >
            github.com/Axpace/Axpace
          </a>
        </div>
      </div>
    </div>
  );
}

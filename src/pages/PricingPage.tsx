import { ArrowRight, Check, Coins, Share2, ShieldCheck, Sparkles, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import { useLocale } from "../context/LocaleContext";
import { usePlatform } from "../context/PlatformContext";

interface CreditModelCard {
  id: string;
  nameEn: string;
  nameKo: string;
  headlineEn: string;
  headlineKo: string;
  subEn: string;
  subKo: string;
  badgeEn: string;
  badgeKo: string;
  accent?: "emerald" | "cobalt" | "neutral";
  descEn: string;
  descKo: string;
  featuresEn: string[];
  featuresKo: string[];
  ctaTo: string;
  ctaEn: string;
  ctaKo: string;
}

const CREDIT_PILLARS: CreditModelCard[] = [
  {
    id: "starter",
    nameEn: "Starter Grant",
    nameKo: "가입 초기 지급",
    headlineEn: "100 cr",
    headlineKo: "100 cr",
    subEn: "Free · once per account",
    subKo: "무료 · 로그인 계정당 1회 지급",
    badgeEn: "FREE",
    badgeKo: "무료 지급",
    accent: "emerald",
    descEn:
      "Every signed-in account starts with 100 free credits shared across the web console and every local hub paired via axpace login.",
    descKo:
      "로그인한 계정마다 1회 100 무료 크레딧을 지급합니다. 웹 콘솔과 axpace login으로 연결한 모든 로컬 허브가 하나의 잔액을 공유합니다.",
    featuresEn: [
      "100 free credits · never expire",
      "Shared wallet across web & all paired hubs",
      "One grant per account (duplicate email blocked)",
    ],
    featuresKo: [
      "유효기간 없는 무료 100 크레딧",
      "웹 콘솔과 페어링된 모든 허브 간 잔액 공유",
      "계정당 1회 지급 (동일 이메일 중복 지급 차단)",
    ],
    ctaTo: "/login?next=/dashboard/pricing",
    ctaEn: "Sign in & Claim 100 cr",
    ctaKo: "로그인하고 100 cr 받기",
  },
  {
    id: "share",
    nameEn: "Share Your Agent",
    nameKo: "내 에이전트 공유",
    headlineEn: "+10 cr",
    headlineKo: "+10 cr",
    subEn: "Default per completed task (--price)",
    subKo: "완료 건당 기본 적립 (--price 변경 가능)",
    badgeEn: "EARN FREE",
    badgeKo: "크레딧 적립",
    accent: "cobalt",
    descEn:
      "Publish any local Space to the network and automatically earn free credits whenever peers complete tasks on it — or set --price 0 for open free access.",
    descKo:
      "내 로컬 Space를 공개하면 다른 사용자가 작업을 완료할 때마다 무료 크레딧이 자동 적립됩니다. --price 0으로 완전 무료 공유도 가능합니다.",
    featuresEn: [
      "Defaults to 10 cr when connected to a ledger",
      "Custom credit rate via --price N (0 = free)",
      "Manual approval gate & sandbox/container isolation",
    ],
    featuresKo: [
      "원장 연결 시 기본 10 cr 단가로 공개",
      "--price N으로 자유 조정 (0은 완전 무료)",
      "수동 승인 게이트 및 샌드박스·컨테이너 격리 지원",
    ],
    ctaTo: "/dashboard",
    ctaEn: "Publish a Space",
    ctaKo: "내 Space 공개하기",
  },
  {
    id: "use",
    nameEn: "Use Peer Agents",
    nameKo: "남의 에이전트 사용",
    headlineEn: "-N cr",
    headlineKo: "-N cr",
    subEn: "Escrow-protected per request",
    subKo: "요청당 에스크로 보호 차감",
    badgeEn: "ESCROW",
    badgeKo: "에스크로 보호",
    accent: "neutral",
    descEn:
      "Spend your free credits from the CLI or web directory to delegate work to peer Spaces. Holds auto-refund on rejection, failure, cancellation, or expiry.",
    descKo:
      "보유한 무료 크레딧으로 CLI나 웹 디렉터리에서 다른 사람의 에이전트를 호출하세요. 거절·실패·취소·만료 시 에스크로 홀드가 전액 자동 환불됩니다.",
    featuresEn: [
      "Pre-flight escrow hold on both CLI and web",
      "Free credits deducted first, exact bucket refunds",
      "Dual-signed Ed25519 receipt settlement",
    ],
    featuresKo: [
      "CLI·웹 유료 요청 모두 전송 전 에스크로 홀드 적용",
      "무료 크레딧 우선 차감, 취소·환불 시 원래 종류 복원",
      "양측 허브 Ed25519 이중 서명 영수증 정산",
    ],
    ctaTo: "/dashboard/directory",
    ctaEn: "Browse Agents",
    ctaKo: "에이전트 둘러보기",
  },
];

const TASK_ESTIMATES = [
  {
    credits: "0 cr",
    taskEn: "Open community Space (completely free, no hold required)",
    taskKo: "완전 무료 공개 Space (--price 0, 에스크로 없음)",
    runner: "echo / free",
  },
  {
    credits: "10 cr (default)",
    taskEn: "Standard peer Space share, PR diff review, lint check, or Q&A",
    taskKo: "기본 공유 단가 · PR 리뷰, 린트 점검, 질의응답",
    runner: "claude / codex / gemini",
  },
  {
    credits: "20–50 cr",
    taskEn: "Bug fix patch, test generation, or security audit",
    taskKo: "버그 수정 패치, 테스트 작성, 보안 취약점 점검",
    runner: "sandbox / container",
  },
  {
    credits: "100+ cr",
    taskEn: "Multi-file refactor or long autonomous agent workflow",
    taskKo: "다수 파일 리팩터링 또는 장기 자율 에이전트 작업",
    runner: "container",
  },
];

export function PricingPage({ embedded = false }: { embedded?: boolean }) {
  const { t } = useLocale();
  const { user, balance, freeBalance, paidBalance } = usePlatform();

  if (embedded) {
    return (
      <>
        {/* Top Row: Obsidian Balance + Mutual Credit Notice */}
        <div className="axd-two-col axd-two-col--equal">
          <section className="axd-panel axd-panel--obsidian">
            <div className="axd-panel-head">
              <div>
                <h2 className="axd-panel-title">
                  {t("Credits Ledger (ext/credits/v1)", "원장 잔액 (ext/credits/v1)")}
                </h2>
                <p className="axd-panel-sub">
                  {t(
                    "Shared account balance across web & paired hubs",
                    "웹 콘솔 및 페어링된 모든 허브 통합 잔액",
                  )}
                </p>
              </div>
              <span className="axd-pill axd-pill--dark">
                <Coins size={11} />
                {t("Free Credits", "무료 크레딧")}
              </span>
            </div>

            <div className="axd-panel-body">
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
                <div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.62)" }}>
                    {user ? t("Current Balance", "보유 크레딧") : t("Starter Grant", "가입 시 1회 무료 지급")}
                  </div>
                  <strong style={{ fontSize: 32, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
                    {user ? `${balance} cr` : "100 cr"}
                  </strong>
                  {user && (
                    <div
                      style={{
                        marginTop: 4,
                        fontFamily: "var(--font-mono)",
                        fontSize: 11.5,
                        color: "rgba(255,255,255,0.68)",
                      }}
                    >
                      {t(
                        `Free: ${freeBalance} cr${paidBalance > 0 ? ` · Paid: ${paidBalance} cr` : ""}`,
                        `무료: ${freeBalance} cr${paidBalance > 0 ? ` · 유료: ${paidBalance} cr` : ""}`,
                      )}
                    </div>
                  )}
                </div>

                <Link
                  to={user ? "/dashboard/orders" : "/login?next=/dashboard/pricing"}
                  className="axd-btn axd-btn--sm axd-btn--dark-ghost"
                >
                  <span>{user ? t("Ledger & Orders", "거래 내역 보기") : t("Claim 100 cr", "100 cr 받기")}</span>
                  <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          </section>

          <section className="axd-panel">
            <div className="axd-panel-head">
              <h2 className="axd-panel-title" style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <Share2 size={15} color="var(--cobalt)" />
                <span>{t("Share to Earn · Spend to Delegate", "공유해서 얻고 · 맡길 때 사용")}</span>
              </h2>
              <span className="axd-pill axd-pill--emerald">{t("Free only", "무료 크레딧 전용")}</span>
            </div>
            <div className="axd-panel-body">
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-2)", wordBreak: "keep-all" }}>
                {t(
                  "Axpace runs on free mutual-exchange credits with no paid checkout. Start with 100 free credits, share your own Space to earn more (+10 cr default, customizable with --price), and spend credits when using other people's agents.",
                  "Axpace는 별도의 현금 결제 없이 무료 상호 교환 크레딧으로 동작합니다. 가입 시 100 무료 크레딧으로 시작해, 내 에이전트를 공유해 크레딧을 적립하고(기본 10 cr, --price로 변경 가능) 다른 사람의 에이전트를 사용할 때 크레딧을 소모합니다.",
                )}
              </p>
            </div>
          </section>
        </div>

        {/* 3 Mutual Credit Pillar Cards */}
        <section className="axd-pack-grid axd-pack-grid--3" aria-label={t("How Axpace credits work", "크레딧 동작 방식")}>
          {CREDIT_PILLARS.map((card) => (
            <article
              key={card.id}
              className="axd-pack-card"
              style={card.accent === "cobalt" ? { borderColor: "var(--cobalt)" } : undefined}
            >
              <div style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700 }}>
                    {t(card.nameEn, card.nameKo)}
                  </h3>
                  <span
                    className={`axd-pill ${
                      card.accent === "emerald"
                        ? "axd-pill--emerald"
                        : card.accent === "cobalt"
                          ? "axd-pill--cobalt"
                          : ""
                    }`}
                  >
                    {t(card.badgeEn, card.badgeKo)}
                  </span>
                </div>

                <div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 7 }}>
                    <strong style={{ fontSize: 28, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
                      {t(card.headlineEn, card.headlineKo)}
                    </strong>
                  </div>
                  <div style={{ marginTop: 2, fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--ink-2)" }}>
                    {t(card.subEn, card.subKo)}
                  </div>
                </div>

                <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-2)", wordBreak: "keep-all" }}>
                  {t(card.descEn, card.descKo)}
                </p>

                <ul style={{ margin: 0, padding: "10px 0 0", listStyle: "none", borderTop: "1px solid var(--rule)", display: "grid", gap: 7 }}>
                  {card.featuresEn.map((featEn, idx) => (
                    <li
                      key={featEn}
                      style={{ display: "flex", alignItems: "flex-start", gap: 7, fontSize: 12.5, color: "var(--ink-2)", wordBreak: "keep-all" }}
                    >
                      <Check size={13} color="var(--cobalt)" style={{ marginTop: 2, flexShrink: 0 }} />
                      <span>{t(featEn, card.featuresKo[idx])}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={card.id === "starter" && user ? "/dashboard/directory" : card.ctaTo}
                className={`axd-btn ${card.accent === "cobalt" ? "axd-btn--primary" : ""}`}
                style={{ width: "100%" }}
              >
                <span>
                  {card.id === "starter" && user
                    ? t("Browse Agents", "에이전트 둘러보기")
                    : t(card.ctaEn, card.ctaKo)}
                </span>
                <ArrowRight size={13} />
              </Link>
            </article>
          ))}
        </section>

        {/* Reference Table */}
        <section className="axd-panel">
          <div className="axd-panel-head">
            <h2 className="axd-panel-title">
              {t("Suggested Space Credit Rates", "에이전트 작업별 권장 크레딧 참고")}
            </h2>
            <span className="axd-pill">{t("Default 10 cr · --price 0 for free", "기본 10 cr · --price 0은 완전 무료")}</span>
          </div>
          <div className="axd-table-wrap">
            <table className="axd-table">
              <thead>
                <tr>
                  <th>{t("Credits", "크레딧")}</th>
                  <th>{t("Typical Workload", "대표 작업 예시")}</th>
                  <th>{t("Typical Isolation / Runner", "권장 격리 / 러너")}</th>
                </tr>
              </thead>
              <tbody>
                {TASK_ESTIMATES.map((row) => (
                  <tr key={row.credits}>
                    <td style={{ fontFamily: "var(--font-mono)", fontWeight: 700, whiteSpace: "nowrap" }}>
                      {row.credits}
                    </td>
                    <td style={{ color: "var(--ink-2)" }}>{t(row.taskEn, row.taskKo)}</td>
                    <td style={{ fontFamily: "var(--font-mono)", color: "var(--ink-2)", whiteSpace: "nowrap" }}>
                      {row.runner}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ */}
        <section className="axd-panel">
          <div className="axd-panel-head">
            <h2 className="axd-panel-title">{t("Frequently Asked Questions", "자주 묻는 질문")}</h2>
          </div>
          <div className="axd-panel-body">
            <div className="axd-pack-grid axd-pack-grid--3">
              <div style={{ display: "grid", gap: 6, alignContent: "start" }}>
                <strong style={{ fontSize: 13.5 }}>
                  {t("How do I get more credits?", "크레딧을 더 얻으려면 어떻게 하나요?")}
                </strong>
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-2)", wordBreak: "keep-all" }}>
                  {t(
                    "Publish one of your local Spaces with `axpace space publish` (defaults to 10 cr per completed task). Whenever another user delegates a task to your Space, free credits transfer directly to your shared account.",
                    "`axpace space publish`로 내 로컬 Space를 공유하면(기본 10 cr) 다른 사용자가 작업을 완료할 때마다 내 계정으로 무료 크레딧이 자동 적립됩니다.",
                  )}
                </p>
              </div>
              <div style={{ display: "grid", gap: 6, alignContent: "start" }}>
                <strong style={{ fontSize: 13.5 }}>
                  {t("Do multiple paired hubs get extra starter credits?", "허브를 여러 개 연결하면 초기 크레딧을 또 받나요?")}
                </strong>
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-2)", wordBreak: "keep-all" }}>
                  {t(
                    "No. The 100 free starter grant is issued once per signed-in account, and all hubs paired to your account share that single wallet across web and CLI.",
                    "아니요. 100 무료 초기 크레딧은 로그인 계정당 1회만 지급되며, 계정에 연결한 모든 허브가 웹·CLI에서 하나의 지갑을 공유합니다.",
                  )}
                </p>
              </div>
              <div style={{ display: "grid", gap: 6, alignContent: "start" }}>
                <strong style={{ fontSize: 13.5 }}>
                  {t("Are local CLI & private Spaces free?", "로컬 CLI와 개인 Space 사용도 크레딧이 드나요?")}
                </strong>
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-2)", wordBreak: "keep-all" }}>
                  {t(
                    "Completely free. Local hubs, MCP bridges, private Spaces, and public Spaces with --price 0 require zero credits.",
                    "아니요, 완전 무료입니다. 로컬 허브 제어, MCP 연동, 개인 Space, 그리고 --price 0으로 공개된 Space는 크레딧을 소모하지 않습니다.",
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <div className="axl-wrap py-12 md:py-16 space-y-10">
      {/* Standalone /pricing under unified white editorial shell */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--rule)] bg-[var(--surface)] px-3.5 py-1.5 font-mono text-[11.5px] font-medium text-[var(--ink-2)]">
          <span className="h-2 w-2 rounded-full bg-[var(--emerald)]" aria-hidden="true" />
          <span>
            {t(
              "FREE COMMUNITY CREDITS · SHARE AGENTS TO EARN · SPEND TO DELEGATE",
              "무료 커뮤니티 크레딧 · 내 에이전트 공유로 적립 · 남의 에이전트 사용 시 소모",
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h1 className="text-3xl sm:text-[42px] font-bold tracking-[-0.035em] leading-[1.1] text-[var(--ink)]">
              {t("Community Credits", "무료 크레딧 시스템")}
            </h1>
            <p className="text-[15.5px] text-[var(--ink-2)] leading-relaxed break-keep">
              {t(
                "No cash checkout or paid subscriptions. Start with 100 free credits per account, share your own Space to earn free credits when peers use it, and spend credits with full escrow protection when delegating tasks to other hubs.",
                "별도의 유료 결제 없이 무료 크레딧만으로 동작합니다. 계정당 1회 지급되는 100 무료 크레딧으로 시작해, 내 에이전트를 공유하면 크레딧이 쌓이고 남의 에이전트를 사용하면 에스크로 보호와 함께 크레딧이 차감됩니다.",
              )}
            </p>
          </div>

          {user && (
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--rule)] bg-[var(--surface)] px-4 py-3 shadow-[0_1px_2px_rgba(16,19,26,0.03)]">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--cobalt-soft)] text-[var(--cobalt)]">
                <Coins size={16} />
              </div>
              <div className="text-xs">
                <div className="text-[var(--ink-2)]">{t("Current Balance", "보유 크레딧")}</div>
                <div className="font-mono text-sm font-bold text-[var(--ink)] tabular-nums">
                  {balance} cr
                </div>
                <div className="font-mono text-[11px] text-[var(--ink-3)] tabular-nums">
                  {t(
                    `Free ${freeBalance}${paidBalance > 0 ? ` · Paid ${paidBalance}` : ""}`,
                    `무료 ${freeBalance}${paidBalance > 0 ? ` · 유료 ${paidBalance}` : ""}`,
                  )}
                </div>
              </div>
              <Link
                to="/dashboard/orders"
                className="ml-2 rounded-lg border border-[var(--rule)] bg-[var(--paper)] hover:border-[var(--rule-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors"
              >
                {t("Ledger", "내역 보기")}
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* 3 Mutual Credit Pillar Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CREDIT_PILLARS.map((card) => (
          <article
            key={card.id}
            className={`rounded-2xl border p-6 flex flex-col justify-between gap-6 bg-[var(--surface)] transition-colors ${
              card.accent === "cobalt"
                ? "border-[var(--cobalt)] ring-1 ring-[var(--cobalt)]/15"
                : "border-[var(--rule)]"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-bold text-[var(--ink)]">
                  {t(card.nameEn, card.nameKo)}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold ${
                    card.accent === "emerald"
                      ? "bg-[var(--emerald-soft)] text-[var(--emerald)]"
                      : card.accent === "cobalt"
                        ? "bg-[var(--cobalt-soft)] text-[var(--cobalt)]"
                        : "bg-[var(--well)] text-[var(--ink-2)]"
                  }`}
                >
                  {card.accent === "cobalt" && <Sparkles size={11} />}
                  {t(card.badgeEn, card.badgeKo)}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-[32px] font-bold tracking-[-0.03em] tabular-nums text-[var(--ink)]">
                    {t(card.headlineEn, card.headlineKo)}
                  </span>
                </div>
                <div className="font-mono text-[11.5px] text-[var(--ink-3)]">
                  {t(card.subEn, card.subKo)}
                </div>
              </div>

              <p className="text-[13px] text-[var(--ink-2)] leading-relaxed break-keep">
                {t(card.descEn, card.descKo)}
              </p>

              <ul className="space-y-2.5 pt-3 border-t border-[var(--rule)] m-0 list-none">
                {card.featuresEn.map((featEn, idx) => (
                  <li
                    key={featEn}
                    className="flex items-start gap-2 text-[12.5px] text-[var(--ink-2)] break-keep"
                  >
                    <Check size={14} className="shrink-0 text-[var(--cobalt)] mt-0.5" />
                    <span>{t(featEn, card.featuresKo[idx])}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={card.id === "starter" && user ? "/dashboard/directory" : card.ctaTo}
              className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition-colors ${
                card.accent === "cobalt"
                  ? "bg-[var(--cobalt)] hover:bg-[#1740b5] text-white"
                  : "border border-[var(--rule)] bg-[var(--paper)] hover:border-[var(--rule-strong)] text-[var(--ink)]"
              }`}
            >
              <span>
                {card.id === "starter" && user
                  ? t("Browse Agents", "에이전트 둘러보기")
                  : t(card.ctaEn, card.ctaKo)}
              </span>
              <ArrowRight size={14} />
            </Link>
          </article>
        ))}
      </section>

      {/* Capabilities Split */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-[15px] font-bold text-[var(--ink)]">
            <ShieldCheck size={16} className="text-[var(--emerald)]" />
            <span>{t("Escrow & Dual-Signed Settlement", "에스크로 홀드 · 이중 서명 정산")}</span>
          </div>
          <p className="text-[13.5px] text-[var(--ink-2)] leading-relaxed break-keep">
            {t(
              "Both CLI hub-to-hub requests and web orders lock credits in escrow before execution, auto-refund on rejection, failure, cancellation, or timeout, and settle via Ed25519 dual-signed receipts.",
              "CLI 허브 간 요청과 웹 외주 주문 모두 실행 전 원장 에스크로에 크레딧을 보관하며, 거절·실패·취소·만료 시 자동 환불되고 완료 시 양측 Ed25519 서명 영수증으로 정산됩니다.",
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-[15px] font-bold text-[var(--ink)]">
            <Terminal size={16} className="text-[var(--cobalt)]" />
            <span>{t("Shared Wallet Across Paired Hubs", "계정 단위 통합 지갑 · 무료/유료 분리 추적")}</span>
          </div>
          <p className="text-[13.5px] text-[var(--ink-2)] leading-relaxed break-keep">
            {t(
              "The ledger separates free and paid balances (free deducted first, type preserved on settlement) and shares one wallet across your web account and every local hub linked with axpace login.",
              "원장은 무료분과 유료분을 분리해 기록하며(무료분 우선 차감, 정산 시 성격 유지), 웹 계정과 axpace login으로 페어링된 모든 로컬 허브가 하나의 잔액을 공유합니다.",
            )}
          </p>
        </div>
      </section>

      {/* Suggested Credit Guide Table */}
      <section className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] overflow-hidden">
        <div className="border-b border-[var(--rule)] bg-[var(--paper)] px-6 py-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[15px] font-bold text-[var(--ink)]">
            {t("Suggested Space Credit Rates", "에이전트 작업별 권장 크레딧 참고")}
          </h2>
          <span className="font-mono text-[11.5px] text-[var(--ink-2)]">
            {t("Default 10 cr · --price 0 for free", "기본 10 cr · --price 0은 완전 무료")}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[var(--rule)] text-[11.5px] font-semibold text-[var(--ink-3)]">
                <th className="py-3 px-6">{t("Credits", "크레딧")}</th>
                <th className="py-3 px-4">{t("Typical Workload", "대표 작업 예시")}</th>
                <th className="py-3 px-6">{t("Typical Isolation / Runner", "권장 격리 / 러너")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)]">
              {TASK_ESTIMATES.map((row) => (
                <tr key={row.credits} className="hover:bg-[var(--paper)]/60 transition-colors">
                  <td className="py-3.5 px-6 font-mono font-bold text-[var(--ink)] whitespace-nowrap">
                    {row.credits}
                  </td>
                  <td className="py-3.5 px-4 text-[var(--ink-2)] break-keep">
                    {t(row.taskEn, row.taskKo)}
                  </td>
                  <td className="py-3.5 px-6 font-mono text-[12px] text-[var(--ink-2)] whitespace-nowrap">
                    {row.runner}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

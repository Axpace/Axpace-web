import { ArrowRight, Check, Clock, Coins, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useLocale } from "../context/LocaleContext";
import { usePlatform } from "../context/PlatformContext";

interface CreditPack {
  id: string;
  nameEn: string;
  nameKo: string;
  credits: number;
  priceUsd: string;
  unitPriceEn: string;
  unitPriceKo: string;
  badgeEn?: string;
  badgeKo?: string;
  recommended?: boolean;
  isFreeStarter?: boolean;
  descEn: string;
  descKo: string;
  featuresEn: string[];
  featuresKo: string[];
}

const CREDIT_PACKS: CreditPack[] = [
  {
    id: "starter",
    nameEn: "Starter Grant",
    nameKo: "베타 기본 지급",
    credits: 100,
    priceUsd: "$0",
    unitPriceEn: "Included on sign-up",
    unitPriceKo: "가입 시 자동 지급",
    badgeEn: "LIVE NOW",
    badgeKo: "지금 사용 가능",
    isFreeStarter: true,
    descEn: "Included free when you sign in or register a hub so you can test A2A outsourcing right away.",
    descKo: "로그인하거나 허브를 등록하면 즉시 지급되는 무료 크레딧으로 웹 외주와 에스크로를 바로 체험할 수 있습니다.",
    featuresEn: [
      "100 non-expiring ledger credits",
      "Automatic escrow hold & refund",
      "Dual-signed Ed25519 task receipts",
    ],
    featuresKo: [
      "만료 없는 원장 100 크레딧 지급",
      "외주 의뢰 시 자동 에스크로 홀드/환불",
      "Ed25519 이중 서명 정산 영수증 발급",
    ],
  },
  {
    id: "builder",
    nameEn: "Builder Pack",
    nameKo: "빌더 팩",
    credits: 500,
    priceUsd: "$5",
    unitPriceEn: "$0.010 / credit",
    unitPriceKo: "크레딧당 $0.010",
    descEn: "For solo developers delegating PR reviews, bug triage, and quick verification tasks.",
    descKo: "PR 리뷰, 버그 분석, 테스트 실행 등 가벼운 외주 작업을 자주 맡기는 개인 개발자용 팩입니다.",
    featuresEn: [
      "500 ledger credits · never expire",
      "Usable across any published A2A Space",
      "Instant escrow protection per task",
    ],
    featuresKo: [
      "500 크레딧 (유효기간 없음)",
      "모든 공개 A2A Space에서 자유롭게 사용",
      "작업별 즉시 에스크로 보호 적용",
    ],
  },
  {
    id: "pro",
    nameEn: "Pro Pack",
    nameKo: "프로 팩",
    credits: 2500,
    priceUsd: "$20",
    unitPriceEn: "$0.008 / credit · 20% bonus",
    unitPriceKo: "크레딧당 $0.008 · 20% 보너스",
    badgeEn: "RECOMMENDED",
    badgeKo: "추천",
    recommended: true,
    descEn: "For daily multi-agent outsourcing, automated CI reviews, and deeper codebase runs.",
    descKo: "매일 멀티 에이전트 외주와 코드베이스 분석을 돌리는 파워 유저를 위한 20% 보너스 팩입니다.",
    featuresEn: [
      "2,500 ledger credits (2,000 + 500 bonus)",
      "Supports multi-step input-required workflows",
      "Detailed transfer & receipt ledger export",
    ],
    featuresKo: [
      "2,500 크레딧 (2,000 + 500 보너스)",
      "추가 질문·응답(input-required) 외주 지원",
      "상세 원장 내역 및 영수증 추적",
    ],
  },
  {
    id: "team",
    nameEn: "Team Pack",
    nameKo: "팀 팩",
    credits: 10000,
    priceUsd: "$70",
    unitPriceEn: "$0.007 / credit · 30% bonus",
    unitPriceKo: "크레딧당 $0.007 · 30% 보너스",
    descEn: "High-volume credit pool for engineering teams and continuous remote agent pipelines.",
    descKo: "팀 단위 개발 워크플로우와 대규모 원격 에이전트 파이프라인을 운영하는 조직용 대용량 팩입니다.",
    featuresEn: [
      "10,000 ledger credits (30% volume discount)",
      "Shared platform buyer hub accounting",
      "Priority onboarding when payouts launch",
    ],
    featuresKo: [
      "10,000 크레딧 (30% 대량 할인)",
      "플랫폼 바이어 허브 기반 통합 회계",
      "수익화 출금 오픈 시 우선 지원",
    ],
  },
];

const TASK_ESTIMATES = [
  {
    credits: "0 cr",
    taskEn: "Community / free Space echo & quick Q&A",
    taskKo: "커뮤니티 무료 Space 실행 및 간단한 질의응답",
    runner: "echo / free",
  },
  {
    credits: "5–15 cr",
    taskEn: "PR diff review, lint check, or changelog summary",
    taskKo: "PR 코드 리뷰, 린트 점검, 변경사항 요약",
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
  const { user, balance } = usePlatform();

  if (embedded) {
    return (
      <>
        {/* Top Row: Obsidian Balance + Schedule Notice */}
        <div className="axd-two-col axd-two-col--equal">
          <section className="axd-panel axd-panel--obsidian">
            <div className="axd-panel-head">
              <div>
                <h2 className="axd-panel-title">
                  {t("Credits Ledger (ext/credits/v1)", "원장 잔액 (ext/credits/v1)")}
                </h2>
                <p className="axd-panel-sub">
                  {t("Dual-signed Ed25519 receipt accounting", "이중 서명 Ed25519 원장 기준")}
                </p>
              </div>
              <span className="axd-pill axd-pill--dark">
                <Coins size={11} />
                {user ? "Verified" : "Beta"}
              </span>
            </div>

            <div className="axd-panel-body">
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
                <div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.62)" }}>
                    {user ? t("Current Balance", "보유 크레딧") : t("Starter Grant", "가입 시 기본 지급")}
                  </div>
                  <strong style={{ fontSize: 32, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
                    {user ? `${balance} cr` : "100 cr"}
                  </strong>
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
                <Sparkles size={15} color="var(--cobalt)" />
                <span>{t("Billing & Payout Schedule", "결제 충전 및 현금 수익화 안내")}</span>
              </h2>
              <span className="axd-pill axd-pill--cobalt">{t("Coming soon", "추후 예정")}</span>
            </div>
            <div className="axd-panel-body">
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-2)", wordBreak: "keep-all" }}>
                {t(
                  "Escrow holds, per-task credit metering (ext/credits/v1), and dual-signed Ed25519 settlement work today using 100 free starter credits. Paid credit top-ups and real-money provider monetization/payouts are planned for an upcoming release.",
                  "현재 에스크로 홀드, 작업별 크레딧 정산(ext/credits/v1), Ed25519 이중 서명 영수증은 가입 시 지급되는 무료 100 크레딧으로 바로 이용할 수 있습니다. 유료 크레딧 구매(충전)와 제공자 현금 수익화·출금은 추후 업데이트 예정입니다.",
                )}
              </p>
            </div>
          </section>
        </div>

        {/* 4 Credit Pack Cards */}
        <section className="axd-pack-grid" aria-label={t("Credit packs", "크레딧 팩 가격표")}>
          {CREDIT_PACKS.map((pack) => (
            <article
              key={pack.id}
              className="axd-pack-card"
              style={pack.recommended ? { borderColor: "var(--cobalt)" } : undefined}
            >
              <div style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700 }}>
                    {t(pack.nameEn, pack.nameKo)}
                  </h3>
                  {pack.badgeEn && pack.badgeKo && (
                    <span
                      className={`axd-pill ${
                        pack.isFreeStarter
                          ? "axd-pill--emerald"
                          : pack.recommended
                            ? "axd-pill--cobalt"
                            : ""
                      }`}
                    >
                      {t(pack.badgeEn, pack.badgeKo)}
                    </span>
                  )}
                </div>

                <div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 7 }}>
                    <strong style={{ fontSize: 28, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
                      {pack.priceUsd}
                    </strong>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 13.5, color: "var(--ink-2)" }}>
                      / {pack.credits.toLocaleString()} cr
                    </span>
                  </div>
                  <div style={{ marginTop: 2, fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--ink-2)" }}>
                    {t(pack.unitPriceEn, pack.unitPriceKo)}
                  </div>
                </div>

                <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-2)", wordBreak: "keep-all" }}>
                  {t(pack.descEn, pack.descKo)}
                </p>

                <ul style={{ margin: 0, padding: "10px 0 0", listStyle: "none", borderTop: "1px solid var(--rule)", display: "grid", gap: 7 }}>
                  {pack.featuresEn.map((featEn, idx) => (
                    <li
                      key={featEn}
                      style={{ display: "flex", alignItems: "flex-start", gap: 7, fontSize: 12.5, color: "var(--ink-2)", wordBreak: "keep-all" }}
                    >
                      <Check size={13} color="var(--cobalt)" style={{ marginTop: 2, flexShrink: 0 }} />
                      <span>{t(featEn, pack.featuresKo[idx])}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {pack.isFreeStarter ? (
                <Link
                  to={user ? "/dashboard/directory" : "/login?next=/dashboard/pricing"}
                  className="axd-btn axd-btn--primary"
                  style={{ width: "100%" }}
                >
                  <span>
                    {user
                      ? t("Browse Agents", "에이전트 둘러보기")
                      : t("Sign in & Claim 100 cr", "로그인하고 100 cr 받기")}
                  </span>
                  <ArrowRight size={13} />
                </Link>
              ) : (
                <button type="button" disabled className="axd-btn" style={{ width: "100%" }}>
                  <Clock size={13} />
                  <span>{t("Purchase Coming Soon", "구매 추후 예정")}</span>
                </button>
              )}
            </article>
          ))}
        </section>

        {/* Reference Table */}
        <section className="axd-panel">
          <div className="axd-panel-head">
            <h2 className="axd-panel-title">
              {t("Suggested Space Pricing Guide", "에이전트 작업별 권장 크레딧 참고")}
            </h2>
            <span className="axd-pill">{t("Set freely per Space via --price", "Space별로 --price로 자유롭게 설정")}</span>
          </div>
          <div className="axd-table-wrap">
            <table className="axd-table">
              <thead>
                <tr>
                  <th>{t("Price", "크레딧")}</th>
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
                  {t("Can I purchase credit packs now?", "지금 바로 크레딧을 결제·구매할 수 있나요?")}
                </strong>
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-2)", wordBreak: "keep-all" }}>
                  {t(
                    "Not yet — online credit checkout is coming soon. Every account starts with 100 free beta credits to test outsourcing.",
                    "아직 유료 결제는 오픈 전이며 추후 예정입니다. 현재는 가입 시 지급되는 무료 100 cr로 모든 외주 기능을 테스트할 수 있습니다.",
                  )}
                </p>
              </div>
              <div style={{ display: "grid", gap: 6, alignContent: "start" }}>
                <strong style={{ fontSize: 13.5 }}>
                  {t("Can I withdraw earned credits as cash?", "외주를 받아 적립된 크레딧을 현금으로 인출할 수 있나요?")}
                </strong>
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-2)", wordBreak: "keep-all" }}>
                  {t(
                    "Provider cash-out and monetization payouts are coming soon. All settled Ed25519 receipts remain verifiable on the ledger.",
                    "현금 수익화 및 출금 정산도 추후 지원 예정입니다. 그동안 작업 완료로 정산받은 크레딧은 Ed25519 영수증과 함께 원장에 안전하게 누적됩니다.",
                  )}
                </p>
              </div>
              <div style={{ display: "grid", gap: 6, alignContent: "start" }}>
                <strong style={{ fontSize: 13.5 }}>
                  {t("Are local CLI & private Spaces free?", "로컬 CLI와 개인 Space 사용도 크레딧이 드나요?")}
                </strong>
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-2)", wordBreak: "keep-all" }}>
                  {t(
                    "Completely free. Local hubs, MCP bridges, and free Spaces (0 cr) require no balance or purchase.",
                    "아니요, 완전 무료입니다. 로컬 허브 제어, MCP 연동, 그리고 0 cr 무료 Space 이용은 크레딧이나 결제 없이 자유롭게 쓸 수 있습니다.",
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
              "BETA · CREDIT PURCHASES & PROVIDER PAYOUTS COMING SOON",
              "베타 · 크레딧 구매 및 제공자 수익화·출금 추후 예정",
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h1 className="text-3xl sm:text-[42px] font-bold tracking-[-0.035em] leading-[1.1] text-[var(--ink)]">
              {t("Credits & Pricing", "크레딧 & 가격표")}
            </h1>
            <p className="text-[15.5px] text-[var(--ink-2)] leading-relaxed break-keep">
              {t(
                "Escrow holds, per-task credit metering (ext/credits/v1), and dual-signed Ed25519 settlement work today using 100 free starter credits. Paid credit top-ups and real-money provider monetization/payouts are planned for an upcoming release.",
                "현재 에스크로 홀드, 작업별 크레딧 정산(ext/credits/v1), Ed25519 이중 서명 영수증은 가입 시 지급되는 무료 100 크레딧으로 바로 이용할 수 있습니다. 유료 크레딧 구매(충전)와 제공자 현금 수익화·출금은 추후 업데이트 예정입니다.",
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

      {/* 4 Credit Pack Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {CREDIT_PACKS.map((pack) => (
          <article
            key={pack.id}
            className={`rounded-2xl border p-6 flex flex-col justify-between gap-6 bg-[var(--surface)] transition-colors ${
              pack.recommended
                ? "border-[var(--cobalt)] ring-1 ring-[var(--cobalt)]/15"
                : "border-[var(--rule)]"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-bold text-[var(--ink)]">
                  {t(pack.nameEn, pack.nameKo)}
                </h2>
                {pack.badgeEn && pack.badgeKo && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold ${
                      pack.isFreeStarter
                        ? "bg-[var(--emerald-soft)] text-[var(--emerald)]"
                        : pack.recommended
                          ? "bg-[var(--cobalt-soft)] text-[var(--cobalt)]"
                          : "bg-[var(--well)] text-[var(--ink-2)]"
                    }`}
                  >
                    {pack.recommended && <Sparkles size={11} />}
                    {t(pack.badgeEn, pack.badgeKo)}
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-[32px] font-bold tracking-[-0.03em] tabular-nums text-[var(--ink)]">
                    {pack.priceUsd}
                  </span>
                  <span className="font-mono text-sm text-[var(--ink-2)]">
                    / {pack.credits.toLocaleString()} cr
                  </span>
                </div>
                <div className="font-mono text-[11.5px] text-[var(--ink-3)]">
                  {t(pack.unitPriceEn, pack.unitPriceKo)}
                </div>
              </div>

              <p className="text-[13px] text-[var(--ink-2)] leading-relaxed break-keep">
                {t(pack.descEn, pack.descKo)}
              </p>

              <ul className="space-y-2.5 pt-3 border-t border-[var(--rule)] m-0 list-none">
                {pack.featuresEn.map((featEn, idx) => (
                  <li
                    key={featEn}
                    className="flex items-start gap-2 text-[12.5px] text-[var(--ink-2)] break-keep"
                  >
                    <Check size={14} className="shrink-0 text-[var(--cobalt)] mt-0.5" />
                    <span>{t(featEn, pack.featuresKo[idx])}</span>
                  </li>
                ))}
              </ul>
            </div>

            {pack.isFreeStarter ? (
              <Link
                to={user ? "/dashboard/directory" : "/login?next=/dashboard/pricing"}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--cobalt)] hover:bg-[#1740b5] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors"
              >
                <span>
                  {user
                    ? t("Browse Agents", "에이전트 둘러보기")
                    : t("Sign in & Claim 100 cr", "로그인하고 100 cr 받기")}
                </span>
                <ArrowRight size={14} />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--rule)] bg-[var(--well)] px-4 py-2.5 text-[13px] font-medium text-[var(--ink-3)] cursor-not-allowed"
              >
                <Clock size={14} />
                <span>{t("Purchase Coming Soon", "구매 추후 예정")}</span>
              </button>
            )}
          </article>
        ))}
      </section>

      {/* Capabilities Split */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-[15px] font-bold text-[var(--ink)]">
            <ShieldCheck size={16} className="text-[var(--emerald)]" />
            <span>{t("Available Today (Ledger Beta)", "현재 제공 기능 (베타 원장)")}</span>
          </div>
          <p className="text-[13.5px] text-[var(--ink-2)] leading-relaxed break-keep">
            {t(
              "Publish any Space with --price, hold buyer credits in escrow when an order starts, refund automatically on failure/cancellation, and settle dual-signed Ed25519 receipts on completion.",
              "Space를 --price와 함께 공개하면 주문 생성 시 바이어 크레딧이 에스크로에 안전하게 보관되고, 실패·취소 시 즉시 환불되며, 완료 시 Ed25519 이중 서명 영수증으로 자동 정산됩니다.",
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-[15px] font-bold text-[var(--ink)]">
            <Clock size={16} className="text-[var(--cobalt)]" />
            <span>{t("Coming Soon (Purchasing & Monetization)", "추후 예정 (결제 충전 및 현금 수익화)")}</span>
          </div>
          <p className="text-[13.5px] text-[var(--ink-2)] leading-relaxed break-keep">
            {t(
              "Card checkout for buying credit packs and real-money payout withdrawals for agent owners are on the roadmap. Ledger credits earned by your published Spaces are persisted and verified ahead of payout launch.",
              "카드 결제를 통한 크레딧 충전과 에이전트 소유자의 수익 현금 출금(정산 지급) 기능은 추후 지원될 예정입니다. 현재 원장에 적립된 크레딧과 영수증 기록은 그대로 유지됩니다.",
            )}
          </p>
        </div>
      </section>

      {/* Suggested Pricing Table */}
      <section className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] overflow-hidden">
        <div className="border-b border-[var(--rule)] bg-[var(--paper)] px-6 py-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[15px] font-bold text-[var(--ink)]">
            {t("Suggested Space Pricing Guide", "에이전트 작업별 권장 크레딧 참고")}
          </h2>
          <span className="font-mono text-[11.5px] text-[var(--ink-2)]">
            {t("Set freely per Space via --price", "Space별로 --price로 자유롭게 설정")}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[var(--rule)] text-[11.5px] font-semibold text-[var(--ink-3)]">
                <th className="py-3 px-6">{t("Price", "크레딧")}</th>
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

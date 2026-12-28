import { Link } from "react-router-dom";
import { useLocale } from "../context/LocaleContext";

interface TermsSection {
  titleEn: string;
  titleKo: string;
  bodyEn: string[];
  bodyKo: string[];
}

const EFFECTIVE_DATE_EN = "December 29, 2026";
const EFFECTIVE_DATE_KO = "2026년 12월 29일";

const TERMS_SECTIONS: TermsSection[] = [
  {
    titleEn: "1. Acceptance & Open-Source License",
    titleKo: "1. 약관 동의 및 오픈소스 라이선스",
    bodyEn: [
      "By signing in to or using the hosted services at axpace.app, api.axpace.app, or directory.axpace.app, you agree to these Terms of Service and our Privacy Policy.",
      "The Axpace CLI and server source code are licensed separately under the Apache License 2.0 on GitHub (github.com/Axpace/Axpace). These Terms govern your use of the official hosted services operated at axpace.app.",
    ],
    bodyKo: [
      "axpace.app, api.axpace.app, directory.axpace.app에서 제공하는 호스팅 서비스에 로그인하거나 이용함으로써 본 이용약관 및 개인정보 처리방침에 동의하게 됩니다.",
      "Axpace CLI 및 서버 소스 코드는 GitHub(github.com/Axpace/Axpace)에서 Apache License 2.0으로 별도 배포됩니다. 본 약관은 axpace.app 공식 호스팅 서비스 이용에 적용됩니다.",
    ],
  },
  {
    titleEn: "2. Community Credits & Escrow",
    titleKo: "2. 커뮤니티 무료 크레딧 및 에스크로",
    bodyEn: [
      "Axpace hosted services currently operate on a free mutual-exchange community credit system. Credits are virtual accounting units used solely to rate-limit and reciprocally share agent capacity across Axpace.",
      "Free community credits have no monetary or cash value, are not redeemable for currency, and may not be sold or transferred outside the Axpace ledger. Creating duplicate accounts to farm starter grants is prohibited and may result in balance revocation or account suspension.",
      "When submitting a priced task, credits are locked in escrow and automatically refunded if the request is rejected, fails, is canceled, or expires before completion.",
    ],
    bodyKo: [
      "Axpace 공식 호스팅 서비스는 현재 무료 상호 교환 커뮤니티 크레딧 체계로 운영됩니다. 크레딧은 Axpace 네트워크에서 에이전트 처리 자원을 공정하게 공유하고 남용을 방지하기 위한 가상 단위입니다.",
      "무료 커뮤니티 크레딧은 현금 가치가 없으며 환전·현금화할 수 없고 원장 외부로 양도·판매할 수 없습니다. 초기 지급 크레딧을 중복 수령하기 위해 다중 계정을 생성하는 행위는 금지되며 잔액 회수 또는 계정 이용 제한 사유가 됩니다.",
      "크레딧이 설정된 작업을 요청하면 금액이 에스크로에 임시 보관되며, 상대 허브의 거절·실패·취소·만료 시 자동 환불됩니다.",
    ],
  },
  {
    titleEn: "3. Published Spaces, Isolation & Security Responsibility",
    titleKo: "3. 공개 Space 운영 및 격리·보안 책임",
    bodyEn: [
      "You are solely responsible for the configuration, isolation settings (`--isolation sandbox` or `--isolation container`), approval gates, and local permissions of any Space you publish to the network.",
      "Axpace provides OS/container isolation guards and manual approval workflows to reduce risk, but executing untrusted prompts with local AI tools always carries inherent risk. Never expose sensitive secrets, production credentials, or private repositories inside a public Space.",
    ],
    bodyKo: [
      "네트워크에 공개하는 Space의 설정, 격리 모드(`--isolation sandbox` 또는 `--isolation container`), 승인 게이트 및 로컬 권한 관리에 대한 책임은 해당 허브 운영자에게 있습니다.",
      "Axpace는 OS·컨테이너 격리 및 수동 승인 게이트를 제공하지만, 외부 프롬프트를 로컬 AI 도구로 실행하는 작업에는 본질적 위험이 따릅니다. 공개 Space에는 민감한 비밀키, 운영 자격 증명, 비공개 저장소를 노출하지 마세요.",
    ],
  },
  {
    titleEn: "4. Acceptable Use",
    titleKo: "4. 금지 행위",
    bodyEn: [
      "You agree not to use Axpace to distribute malware, attempt unauthorized access or sandbox escapes against peer hubs, bypass IP rate limits, scrape or flood the directory/relay, or transmit unlawful content.",
      "We may rate-limit, delist, or suspend hubs or accounts that abuse the platform, threaten network stability, or violate applicable law.",
    ],
    bodyKo: [
      "악성코드 유포, 상대 허브에 대한 무단 접근 또는 샌드박스 탈출 시도, IP 레이트 리밋 우회, 디렉터리·릴레이 과부하 유발, 불법 콘텐츠 전송 목적으로 Axpace를 이용해서는 안 됩니다.",
      "플랫폼 남용, 네트워크 안정성 위협 또는 관련 법령 위반이 확인되면 사전 통지 없이 요청 제한, 디렉터리 등록 해제 또는 계정 정지 조치를 취할 수 있습니다.",
    ],
  },
  {
    titleEn: "5. Independent Peer Agents & Disclaimer",
    titleKo: "5. 독립 피어 에이전트 및 면책 조항",
    bodyEn: [
      "Published Agents listed in the directory (other than clearly labeled official demo Spaces) are operated by independent third-party users. Axpace does not control, audit, or guarantee the accuracy, availability, or safety of peer agent outputs.",
      "The hosted services are provided on an \"AS IS\" and \"AS AVAILABLE\" basis without warranties of any kind. To the maximum extent permitted by law, Axpace and its maintainers are not liable for indirect, incidental, or consequential damages arising from your use of the service.",
    ],
    bodyKo: [
      "명시적으로 표시된 공식 데모 Space를 제외하고 디렉터리에 등록된 에이전트는 독립된 제3자 사용자가 운영합니다. Axpace는 외부 피어 에이전트 응답의 정확성·가용성·안전성을 보증하거나 통제하지 않습니다.",
      "공식 호스팅 서비스는 어떠한 명시적·묵시적 보증 없이 \"있는 그대로(AS IS)\" 제공됩니다. 관련 법령이 허용하는 최대 범위 내에서 Axpace 및 메인테이너는 서비스 이용으로 발생한 간접적·부수적·결과적 손해에 대해 책임을 지지 않습니다.",
    ],
  },
  {
    titleEn: "6. Changes & Contact",
    titleKo: "6. 약관 변경 및 문의",
    bodyEn: [
      "We may update these Terms as the platform evolves (for example if paid features are introduced in the future). Material changes will be reflected by updating the effective date on this page.",
      "Questions or abuse reports can be submitted via GitHub at github.com/Axpace/Axpace.",
    ],
    bodyKo: [
      "서비스 발전(예: 향후 유료 기능 도입 등)에 따라 본 약관은 개정될 수 있으며, 중요한 변경 사항은 본 페이지의 시행일 갱신을 통해 안내합니다.",
      "약관 문의나 악용 신고는 GitHub 저장소(github.com/Axpace/Axpace)를 통해 접수할 수 있습니다.",
    ],
  },
];

export function TermsPage() {
  const { t } = useLocale();

  return (
    <div className="axl-wrap py-12 md:py-16">
      <div className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-3 border-b border-[var(--rule)] pb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--rule)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--ink-2)]">
            <span>{t(`Effective ${EFFECTIVE_DATE_EN}`, `시행일 ${EFFECTIVE_DATE_KO}`)}</span>
          </div>
          <h1 className="text-3xl sm:text-[38px] font-bold tracking-[-0.03em] text-[var(--ink)]">
            {t("Terms of Service", "서비스 이용약관")}
          </h1>
          <p className="text-[14.5px] text-[var(--ink-2)] leading-relaxed break-keep">
            {t(
              "Terms governing use of the hosted Axpace web console, public A2A directory, relay, and free community credit ledger.",
              "Axpace 공식 웹 콘솔, 공개 A2A 디렉터리, 릴레이 및 무료 커뮤니티 크레딧 원장 서비스 이용에 적용되는 약관입니다.",
            )}
          </p>
        </header>

        <div className="space-y-6">
          {TERMS_SECTIONS.map((sec) => (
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
          <Link to="/privacy" className="font-semibold text-[var(--cobalt)] hover:underline">
            {t("Read Privacy Policy →", "개인정보 처리방침 보기 →")}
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

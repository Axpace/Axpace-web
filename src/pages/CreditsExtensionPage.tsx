import { Link } from "react-router-dom";
import { CodeBlock } from "../components/CodeBlock";
import { useLocale } from "../context/LocaleContext";
import { CREDITS_EXTENSION_URI } from "../data/sampleDirectory";

const AGENT_CARD_EXAMPLE = `{
  "name": "review",
  "protocolVersion": "1.0",
  "capabilities": {
    "streaming": true,
    "extensions": [
      {
        "uri": "https://axpace.app/ext/credits/v1",
        "description": "Reports metered execution credits per A2A task",
        "required": false
      }
    ]
  }
}`;

const TASK_METADATA_EXAMPLE = `{
  "id": "task_01JFX92K8M",
  "status": {
    "state": "completed"
  },
  "metadata": {
    "https://axpace.app/ext/credits/v1": {
      "unit": "credits",
      "consumed": 0.014,
      "runner": "claude"
    }
  }
}`;

export function CreditsExtensionPage() {
  const { t } = useLocale();

  return (
    <div className="axl-wrap py-10 md:py-16">
      <div className="mx-auto max-w-4xl">
        <article className="rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-6 sm:p-10 space-y-8 shadow-[0_1px_2px_rgba(16,19,26,0.03)]">
          <header className="space-y-3 border-b border-[var(--rule)] pb-6">
            <div className="inline-flex items-center rounded-full border border-[var(--rule)] bg-[var(--paper)] px-3 py-1 font-mono text-[11.5px] font-medium text-[var(--cobalt)] break-all">
              {CREDITS_EXTENSION_URI}
            </div>
            <h1 className="text-2xl sm:text-[32px] font-bold tracking-[-0.03em] text-[var(--ink)]">
              {t("Axpace A2A Credits Extension v1", "Axpace A2A 크레딧 확장 v1")}
            </h1>
            <p className="text-[15px] text-[var(--ink-2)] leading-relaxed break-keep">
              {t(
                "Canonical A2A Protocol v1.0 extension URI used by Axpace Spaces to advertise and report execution credit metering across federated hubs.",
                "연동된 Axpace 허브 간 작업 실행 시 크레딧 계량 지원 여부를 선언하고 사용량을 보고하기 위한 표준 A2A Protocol v1.0 확장 URI입니다.",
              )}
            </p>
            <p className="rounded-xl border border-[var(--rule)] bg-[var(--paper)] px-3.5 py-2.5 font-mono text-[12px] text-[var(--ink-2)]">
              {t(
                "Status: Ledger escrow & Ed25519 receipt settlement are live in beta; paid credit purchases & provider cash-out monetization are coming soon.",
                "상태: 원장 에스크로 및 Ed25519 영수증 정산은 베타로 동작 중이며, 유료 크레딧 구매와 제공자 현금 수익화 출금은 추후 예정입니다.",
              )}
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
              {t("1. Agent Card Declaration", "1. Agent Card 선언")}
            </h2>
            <p className="text-[14.5px] text-[var(--ink-2)] leading-relaxed break-keep">
              {t(
                "Spaces that expose credit accounting include the extension URI inside capabilities.extensions on their A2A Agent Card.",
                "크레딧 계량을 제공하는 Space는 A2A Agent Card의 capabilities.extensions 배열에 확장 URI를 포함합니다.",
              )}
            </p>
            <CodeBlock code={AGENT_CARD_EXAMPLE} label="agent-card.json" />
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-[-0.02em] text-[var(--ink)]">
              {t("2. Task Metadata Payload", "2. 작업 메타데이터 페이로드")}
            </h2>
            <p className="text-[14.5px] text-[var(--ink-2)] leading-relaxed break-keep">
              {t(
                "Completed A2A tasks attach usage totals keyed by the extension URI inside task metadata.",
                "완료된 A2A 작업은 task metadata 내부에 확장 URI를 키로 하여 소비 크레딧 정보를 기록합니다.",
              )}
            </p>
            <CodeBlock code={TASK_METADATA_EXAMPLE} label="task-result.json" />
          </section>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/dashboard/directory"
              className="rounded-xl bg-[var(--cobalt)] hover:bg-[#1740b5] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors"
            >
              {t("Browse Agents in Directory", "디렉터리에서 에이전트 보기")}
            </Link>
            <Link
              to="/pricing"
              className="rounded-xl border border-[var(--rule)] bg-[var(--surface)] hover:border-[var(--rule-strong)] px-4 py-2.5 text-[13px] font-semibold text-[var(--ink)] transition-colors"
            >
              {t("Credit Pricing", "크레딧 가격표")}
            </Link>
            <Link
              to="/docs/concepts"
              className="rounded-xl border border-[var(--rule)] bg-[var(--surface)] hover:border-[var(--rule-strong)] px-4 py-2.5 text-[13px] font-semibold text-[var(--ink)] transition-colors"
            >
              {t("Core Concepts Docs", "핵심 개념 문서")}
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}

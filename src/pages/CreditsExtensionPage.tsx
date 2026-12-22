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
    <div className="ax-container py-10 md:py-14 max-w-4xl space-y-8">
      <div className="rounded-lg border border-[var(--line)] bg-[var(--bg-card)] p-6 sm:p-8 space-y-6">
        <div className="space-y-2 border-b border-[var(--line)] pb-5">
          <div className="text-xs font-mono text-[var(--ink-dim)]">{CREDITS_EXTENSION_URI}</div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
            {t("Axpace A2A Credits Extension v1", "Axpace A2A 크레딧 확장 v1")}
          </h1>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            {t(
              "Canonical A2A Protocol v1.0 extension URI used by Axpace Spaces to advertise and report execution credit metering across federated hubs.",
              "연동된 Axpace 허브 간 작업 실행 시 크레딧 계량 지원 여부를 선언하고 사용량을 보고하기 위한 표준 A2A Protocol v1.0 확장 URI입니다.",
            )}
          </p>
          <p className="text-xs font-mono text-[var(--ink-dim)]">
            {t(
              "Status: Ledger escrow & Ed25519 receipt settlement are live in beta; paid credit purchases & provider cash-out monetization are coming soon.",
              "상태: 원장 에스크로 및 Ed25519 영수증 정산은 베타로 동작 중이며, 유료 크레딧 구매와 제공자 현금 수익화 출금은 추후 예정입니다.",
            )}
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            {t("1. Agent Card Declaration", "1. Agent Card 선언")}
          </h2>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            {t(
              "Spaces that expose credit accounting include the extension URI inside capabilities.extensions on their A2A Agent Card.",
              "크레딧 계량을 제공하는 Space는 A2A Agent Card의 capabilities.extensions 배열에 확장 URI를 포함합니다.",
            )}
          </p>
          <CodeBlock code={AGENT_CARD_EXAMPLE} label="agent-card.json" />
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            {t("2. Task Metadata Payload", "2. 작업 메타데이터 페이로드")}
          </h2>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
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
            className="rounded-md bg-[var(--ink-primary)] px-4 py-2 text-xs font-medium text-[var(--ink-inverse)]"
          >
            {t("Browse Agents in Directory", "디렉터리에서 에이전트 보기")}
          </Link>
          <Link
            to="/pricing"
            className="rounded-md border border-[var(--line)] bg-[var(--bg-terminal)] hover:border-[var(--line-hover)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)]"
          >
            {t("Credit Pricing", "크레딧 가격표")}
          </Link>
          <Link
            to="/docs/concepts"
            className="rounded-md border border-[var(--line)] bg-[var(--bg-terminal)] hover:border-[var(--line-hover)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)]"
          >
            {t("Core Concepts Docs", "핵심 개념 문서")}
          </Link>
        </div>
      </div>
    </div>
  );
}

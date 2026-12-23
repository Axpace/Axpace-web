import { useEffect, useState } from "react";
import { AxpaceIcon } from "../components/AxpaceIcon";
import { useLocale } from "../context/LocaleContext";
import { agentAt, BLUE, Box, CodeScreen, DARK, DESK, IDLE, Label, Link, NightWindow, Room } from "./iso";

type Status = "wait" | "run" | "done";

/** Approving on the phone wakes the agent on the visitor's computer, through the relay. */
export function PhoneDemo() {
  const { t } = useLocale();
  const [status, setStatus] = useState<Status>("wait");
  const awake = status !== "wait";

  useEffect(() => {
    if (status !== "run") return;
    const id = window.setTimeout(() => setStatus("done"), 3600);
    return () => window.clearTimeout(id);
  }, [status]);

  const badge = { wait: t("Waiting", "승인 대기"), run: t("Running", "작업 중"), done: t("Done", "완료") }[status];
  const action = { wait: t("Approve", "승인"), run: t("Running", "작업 중"), done: t("Try again", "다시 해보기") }[status];

  return (
    <div className="axh-remote">
      <svg
        viewBox="0 0 560 460"
        role="img"
        aria-label={t(
          "Your computer connects out to a relay, and the approval from your phone comes in over that connection",
          "내 컴퓨터가 릴레이로 먼저 연결하고, 휴대폰의 승인이 그 연결을 타고 들어오는 그림",
        )}
      >
        <Link d="M560 230H290" active={status === "run"} />
        <Room
          x={190}
          y={215}
          size={165}
          leftWall={<NightWindow />}
          rightWall={<CodeScreen on={awake} />}
          items={[DESK, agentAt(38, 36, 22, awake ? BLUE : IDLE)]}
        />
        <Box x={430} y={218} size={[62, 62, 62]} faces={DARK} />
        <Label x={190} y={424}>{t("Your computer", "내 컴퓨터")}</Label>
        <Label x={430} y={330}>{t("Relay", "릴레이")}</Label>
      </svg>

      <div className="axh-phone">
        <div className="axh-phone-hub">
          <AxpaceIcon size={20} />
          <span>studio-mac</span>
        </div>
        <div className="axh-phone-card">
          <span className="axh-badge" data-status={status}>
            {badge}
          </span>
          <strong>{t("Pre-release security check", "배포 전 보안 점검")}</strong>
          <span className="axh-credit">+20 cr</span>
          <button
            type="button"
            className="axh-phone-btn"
            data-status={status}
            onClick={() => setStatus((s) => (s === "wait" ? "run" : s === "done" ? "wait" : s))}
          >
            {action}
          </button>
        </div>
      </div>
    </div>
  );
}

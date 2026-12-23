import { useCallback, useEffect, useRef, useState } from "react";
import { AxpaceIcon } from "../components/AxpaceIcon";
import { useLocale } from "../context/LocaleContext";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type Status = "wait" | "run" | "done";
type CursorPhase = "off" | "rest" | "over" | "press";

const START: readonly Status[] = ["wait", "wait", "done"];
const PRICES = [15, 20, 10] as const;
const RUN_MS = 2200;

/** Dashboard preview. A cursor plays it on a loop until the visitor takes over. */
export function ApprovalDemo() {
  const { t } = useLocale();
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [statuses, setStatuses] = useState<readonly Status[]>(START);
  const [selected, setSelected] = useState(0);
  const [cursor, setCursor] = useState<CursorPhase>("off");
  const [inView, setInView] = useState(false);
  const [touched, setTouched] = useState(false);
  const auto = inView && !touched && !reduced;

  const put = useCallback((index: number, status: Status) => {
    setStatuses((prev) => prev.map((s, i) => (i === index ? status : s)));
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // A job that is running always finishes, whoever started it.
  useEffect(() => {
    const timers = statuses.flatMap((s, i) => (s === "run" ? [window.setTimeout(() => put(i, "done"), RUN_MS)] : []));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [statuses, put]);

  useEffect(() => {
    if (!auto) {
      setCursor("off");
      return;
    }
    if (statuses.includes("run")) return;
    const next = statuses.indexOf("wait");
    if (next < 0) {
      const id = window.setTimeout(() => {
        setStatuses(START);
        setSelected(0);
      }, 2600);
      return () => window.clearTimeout(id);
    }
    const timers = [
      window.setTimeout(() => {
        setSelected(next);
        setCursor("rest");
      }, 700),
      window.setTimeout(() => setCursor("over"), 1600),
      window.setTimeout(() => setCursor("press"), 2600),
      window.setTimeout(() => {
        setCursor("over");
        put(next, "run");
      }, 2780),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [auto, statuses, put]);

  const jobs = [
    {
      title: t("Review payments PR", "결제 모듈 PR 리뷰"),
      space: "review · claude",
      text: t("Find anywhere a customer could be charged twice.", "중복 결제가 생길 수 있는 부분을 찾아주세요."),
    },
    {
      title: t("3 hero concept sketches", "주인공 컨셉 아트 3종"),
      space: "artist · agy",
      text: t("Match the mood of the attached sketch.", "첨부한 스케치의 분위기로 그려주세요."),
    },
    {
      title: t("Write login tests", "로그인 테스트 작성"),
      space: "tester · codex",
      text: t("Cover the expired-token case too.", "만료된 토큰을 쓰는 경우까지 확인해주세요."),
    },
  ];
  const statusLabel: Record<Status, string> = {
    wait: t("Waiting", "승인 대기"),
    run: t("Running", "작업 중"),
    done: t("Done", "완료"),
  };
  const buttonLabel: Record<Status, string> = {
    wait: t("Approve and start", "승인하고 시작"),
    run: t("Agent is working", "에이전트가 작업 중입니다"),
    done: t("Done and settled", "완료하고 정산했습니다"),
  };
  const escrowLabel: Record<Status, string> = {
    wait: t("Empty", "비어 있음"),
    run: t("Held", "예치됨"),
    done: t("Settled", "정산됨"),
  };

  const now = statuses[selected];
  const waiting = statuses.filter((s) => s === "wait").length;
  const balance = 100 + PRICES.reduce<number>((sum, price, i) => sum + (statuses[i] === "done" ? price : 0), 0);

  return (
    <div className="axh-demo" ref={root}>
      <div className="axh-dash">
        <div className="axh-dash-side">
          <div className="axh-dash-hub">
            <AxpaceIcon size={22} />
            <span>studio-mac</span>
          </div>
          <div className="axh-dash-tab is-active">
            <span>{t("Waiting", "승인 대기")}</span>
            <span>{waiting}</span>
          </div>
          <div className="axh-dash-tab">{t("Spaces", "스페이스")}</div>
          <div className="axh-dash-tab">{t("History", "작업 기록")}</div>
          <div className="axh-dash-tab">{t("Credits", "크레딧")}</div>
        </div>

        <div className="axh-dash-main">
          <div className="axh-dash-list">
            <div className="axh-dash-list-head">
              <h3>{t("Requests", "받은 요청")}</h3>
              <span className="axh-credit">{balance} cr</span>
            </div>
            {jobs.map((job, i) => (
              <button
                key={job.space}
                type="button"
                className="axh-row"
                aria-pressed={i === selected}
                onClick={() => {
                  setTouched(true);
                  setSelected(i);
                }}
              >
                <span className="axh-row-text">
                  <strong>{job.title}</strong>
                  <span>{job.space}</span>
                </span>
                <span className="axh-badge" data-status={statuses[i]}>
                  {statusLabel[statuses[i]]}
                </span>
              </button>
            ))}
          </div>

          <div className="axh-dash-detail">
            <h4>{jobs[selected].title}</h4>
            <p>{jobs[selected].text}</p>
            <dl>
              <div>
                <dt>{t("From hub", "보낸 허브")}</dt>
                <dd className="axh-mono">hub:7f3a…</dd>
              </div>
              <div>
                <dt>{t("Runs in", "실행 환경")}</dt>
                <dd>{t("Sandbox", "샌드박스")}</dd>
              </div>
              <div>
                <dt>{t("On completion", "완료하면")}</dt>
                <dd className="axh-plus">
                  +{PRICES[selected]} {t("credits", "크레딧")}
                </dd>
              </div>
            </dl>
            <div className="axh-approve-wrap">
              <button
                type="button"
                className="axh-approve"
                data-status={now}
                onClick={() => {
                  setTouched(true);
                  if (now === "wait") put(selected, "run");
                }}
              >
                {buttonLabel[now]}
              </button>
              <svg className="axh-cursor" data-phase={cursor} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 3 21 10.5 13.4 13.2 10.4 21Z" fill="#12151e" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="axh-escrow">
        <div className="axh-escrow-row">
          <strong>{t("Escrow", "에스크로")}</strong>
          <span className="axh-badge" data-status={now}>
            {escrowLabel[now]}
          </span>
        </div>
        <div className="axh-escrow-bar">
          <div data-status={now} />
        </div>
        <div className="axh-escrow-row">
          <span>{t("Your balance", "내 잔액")}</span>
          <span className="axh-mono">{balance} cr</span>
        </div>
      </div>
    </div>
  );
}

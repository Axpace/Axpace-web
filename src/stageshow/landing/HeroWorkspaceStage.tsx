import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check as LucideCheck, Lock, Shield } from "lucide-react";
import { AxpaceIcon } from "../../components/AxpaceIcon";
import {
  Badge,
  Bar,
  Button,
  Check as KitCheck,
  Collapse,
  Spinner,
  Stage,
  Window,
  type Act,
} from "../kit";
import "./HeroWorkspaceStage.css";

type Phase = "pending" | "running" | "settled";

type S = {
  open: boolean;
  phase: Phase;
};

const initial: S = { open: false, phase: "pending" };
const POSTER: S = { open: true, phase: "settled" };

const REST = {
  wide: { x: 750, y: 295 },
  compact: { x: 296, y: 245 },
};

async function script(a: Act<S>) {
  await a.wait(850);
  a.mark("incoming");
  a.put({ open: true });
  await a.wait(950);

  await a.move({ at: "approve", x: 0.82, y: 0.65 });
  await a.wait(220);
  a.mark("approve");
  await a.click();
  a.put({ phase: "running" });

  await a.move(REST[a.layout]);
  await a.wait(1350);

  a.mark("settled");
  a.put({ phase: "settled" });
  await a.wait(2300);

  a.put({ open: false });
  await a.wait(700);
  await a.set({ phase: "pending" });
  await a.wait(300);
}

const HISTORY = [
  { msg: "Rotate webhook keys", space: "code-review", iso: "sandbox", when: "2h ago" },
  null,
  null,
  null,
] as const;

export function HeroWorkspaceStage() {
  return (
    <Stage<S>
      width={860}
      height={440}
      compact={{ below: 780, width: 358, height: 300 }}
      theme="light"
      initial={initial}
      poster={POSTER}
      script={script}
      cursor={{ at: REST, style: "arrow", ripple: true }}
      className="axh"
    >
      {(s, _rect, layout) => (
        <>
          <Window
            url="axpace.app/dashboard"
            className="axh-win"
            sidebarWidth={176}
            sidebar={layout === "compact" ? undefined : <Sidebar />}
          >
            <div className="axh-body">
              <header className="axh-head">
                <div className="axh-title">Approvals</div>
                <span className="axh-hub">
                  <AxpaceIcon size={14} strokeWidth={20} />
                  studio-mac
                </span>
              </header>

              <div className="axh-list">
                <Collapse open={s.open} reveal="drop">
                  <TaskRow
                    title="Audit webhook auth"
                    space="code-review"
                    iso="sandbox"
                    when="Just now"
                    proof={s.phase === "settled"}
                    action={
                      <Button
                        data-target="approve"
                        size="small"
                        variant={s.phase === "pending" ? "primary" : "secondary"}
                        data-phase={s.phase}
                        className="axh-approve-btn"
                        icon={
                          s.phase === "pending" ? undefined : (
                            <ActionIcon settled={s.phase === "settled"} />
                          )
                        }
                      >
                        <ActionLabel phase={s.phase} />
                      </Button>
                    }
                    amount="15 cr"
                    liveAmount
                    settled={s.phase === "settled"}
                  />
                </Collapse>

                {HISTORY.map((row, idx) =>
                  row ? (
                    <TaskRow
                      key={row.msg}
                      title={row.msg}
                      space={row.space}
                      iso={row.iso}
                      when={row.when}
                      proof={false}
                      action={
                        <Badge
                          tone="neutral"
                          className="axh-badge-old"
                          icon={<i className="axh-dot" />}
                        >
                          Settled
                        </Badge>
                      }
                      amount="+15 cr"
                    />
                  ) : (
                    <div key={idx} className="axh-row axh-row--filler">
                      <span className="axh-lines">
                        <Bar w={[182, 146, 198][idx - 1]} h={8} r={4} tone={2} />
                        <Bar w={112} h={7} r={3.5} tone={1} />
                      </span>
                      <Bar w={64} h={20} r={6} tone={1} />
                      <Bar w={34} h={7} r={3.5} tone={1} />
                    </div>
                  ),
                )}
              </div>
            </div>
          </Window>

          {layout !== "compact" && (
            <aside className="axh-sat">
              <div className="axh-sat__head">
                <span className="axh-sat__title">Escrow ledger</span>
                <KitCheck
                  size={15}
                  pending={s.phase === "running"}
                  on={s.phase === "settled"}
                />
              </div>

              <div className="axh-sat__rows">
                <div className="axh-sat__row">
                  <span className="axh-sat__key">Receipt</span>
                  <span className="axh-sat__val axh-sat__state">
                    <span className="axh-sat__word" data-on={s.phase === "pending" || undefined}>
                      Held 15 cr
                    </span>
                    <span className="axh-sat__word" data-on={s.phase === "running" || undefined}>
                      Signing
                    </span>
                    <span
                      className="axh-sat__word axh-sat__val--ok"
                      data-settled=""
                      data-on={s.phase === "settled" || undefined}
                    >
                      Ed25519 ok
                    </span>
                  </span>
                </div>
                <div className="axh-sat__row">
                  <span className="axh-sat__key">Hub balance</span>
                  <span
                    className="axh-sat__val axh-sat__val--ok"
                    data-settled={s.phase === "settled" || undefined}
                  >
                    <span className="axh-sat__state">
                      <span className="axh-sat__word" data-on={s.phase !== "settled" || undefined}>
                        125 cr
                      </span>
                      <span className="axh-sat__word" data-on={s.phase === "settled" || undefined}>
                        140 cr
                      </span>
                    </span>
                  </span>
                </div>
              </div>
            </aside>
          )}
        </>
      )}
    </Stage>
  );
}

function TaskRow({
  title,
  space,
  iso,
  when,
  proof,
  action,
  amount,
  liveAmount,
  settled,
}: {
  title: string;
  space: string;
  iso: string;
  when: string;
  proof: boolean;
  action: ReactNode;
  amount: ReactNode;
  liveAmount?: boolean;
  settled?: boolean;
}) {
  return (
    <div className="axh-row">
      <span className="axh-lines">
        <span className="axh-msg">
          <span className="axh-msg-text">{title}</span>
          <span className="axh-proof" data-on={proof || undefined}>
            Ed25519
          </span>
        </span>
        <span className="axh-meta">
          <span className="axh-meta__item">
            <Shield size={12} strokeWidth={2} />
            {space}
          </span>
          <span className="axh-meta__item">
            <Lock size={12} strokeWidth={2} />
            {iso}
          </span>
          <span className="axh-when">{when}</span>
        </span>
      </span>
      <span className="axh-action-cell">{action}</span>
      <span
        className={liveAmount ? "axh-amount axh-amount--live" : "axh-amount"}
        data-settled={settled || undefined}
      >
        {amount}
      </span>
    </div>
  );
}

function ActionLabel({ phase }: { phase: Phase }) {
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const [w, setW] = useState<number[]>([]);

  useLayoutEffect(() => {
    const measure = () =>
      setW(words.current.map((e) => (e ? Math.ceil(e.getBoundingClientRect().width) + 2 : 0)));
    measure();
    let alive = true;
    void document.fonts?.ready.then(() => {
      if (alive) measure();
    });
    return () => {
      alive = false;
    };
  }, []);

  const order: Phase[] = ["pending", "running", "settled"];
  const on = order.indexOf(phase);
  return (
    <span className="axh-btn-label" style={w.length === 3 && w[on] ? { width: w[on] } : undefined}>
      {order.map((p, i) => (
        <span
          key={p}
          ref={(el) => {
            words.current[i] = el;
          }}
          className="axh-btn-word"
          data-on={i === on || undefined}
        >
          {p === "pending" ? "Approve" : p === "running" ? "Running" : "Settled"}
        </span>
      ))}
    </span>
  );
}

function ActionIcon({ settled }: { settled: boolean }) {
  return (
    <span className="axh-btn-icon" data-settled={settled || undefined}>
      <Spinner size={10} />
      <LucideCheck size={12} strokeWidth={2.2} className="axh-check" />
    </span>
  );
}

function Sidebar() {
  return (
    <nav className="axh-side">
      {[72, 108, 60, 82, 66].map((w, i) => (
        <span key={i} className="axh-nav" data-active={i === 1 || undefined}>
          <Bar w={12} h={12} r={3} tone={i === 1 ? 4 : 2} />
          <Bar w={w} h={6} tone={i === 1 ? 4 : 2} className="axh-nav__bar" />
        </span>
      ))}
    </nav>
  );
}

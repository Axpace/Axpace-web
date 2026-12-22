import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import {
  Badge,
  Bar,
  Check,
  Collapse,
  Connector,
  Stage,
  Window,
  type Act,
} from "../kit";
import "./AxpaceBento.css";

type StepState = { step: number };

const onceScript = (maxStep: number) => async (a: Act<StepState>) => {
  await a.wait(350);
  for (let s = 1; s <= maxStep; s++) {
    await a.set({ step: s });
    await a.wait(380);
  }
};

function usePictureWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(340);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setWidth(Math.max(1, Math.round(node.getBoundingClientRect().width)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function Tile({
  area,
  dark,
  title,
  copy,
  children,
}: {
  area: string;
  dark?: boolean;
  title: string;
  copy: string;
  children: ReactNode;
}) {
  return (
    <section className={`ab-tile ab-tile--${area}`} data-dark={dark || undefined} data-crop>
      <p className="ab-copy">
        <b>{title}</b> {copy}
      </p>
      {children}
    </section>
  );
}

/* 1. Discovery Hero UI (the only Window in the grid) */
function DiscoveryTile({ ko }: { ko: boolean }) {
  const [ref, width] = usePictureWidth();
  return (
    <Tile
      area="hero"
      title={ko ? "공개 A2A 디렉터리 검색." : "Discover signed agents."}
      copy={
        ko
          ? "Ed25519로 서명된 Agent Card와 요금을 즉시 조회해 원격 에이전트를 연결합니다."
          : "Look up verified Ed25519 Agent Cards and upfront credit rates across hubs."
      }
    >
      <div ref={ref} className="ab-picture">
        <Stage<StepState>
          width={width}
          height={254}
          theme="light"
          play="once"
          initial={{ step: 1 }}
          poster={{ step: 1 }}
          script={onceScript(1)}
          className="ab-stage"
        >
          {(s) => (
            <Window url="directory.axpace.app/v1/search" className="ab-dir-win" body={{ "data-crop": "" }}>
              <div className="ab-dir-body">
                <div className="ab-dir-bar">
                  <span className="ab-dir-query">
                    <Search size={13} strokeWidth={2} />
                    security-audit
                  </span>
                  <Badge tone={s.step >= 1 ? "success" : "neutral"}>
                    {s.step >= 1 ? "Verified JWS" : "Querying"}
                  </Badge>
                </div>

                <Collapse open={s.step >= 1} reveal="drop">
                  <div className="ab-dir-row">
                    <span className="ab-dir-agent">security-audit · claude</span>
                    <Badge tone="accent">sandbox</Badge>
                    <span className="ab-dir-price">20 cr</span>
                  </div>
                </Collapse>

                {[
                  [142, 54],
                  [118, 44],
                  [164, 48],
                ].map(([w, p], idx) => (
                  <div key={idx} className="ab-dir-row">
                    <Bar w={w} h={8} r={4} tone={2} />
                    <Bar w={48} h={18} r={9} tone={1} />
                    <Bar w={p} h={7} r={3.5} tone={1} />
                  </div>
                ))}
              </div>
            </Window>
          )}
        </Stage>
      </div>
    </Tile>
  );
}

/* 2. Dark Punctuation Stat */
function IsolationTile({ ko }: { ko: boolean }) {
  return (
    <Tile
      area="stat"
      dark
      title={ko ? "원격 요청 OS 격리." : "Isolated execution."}
      copy={
        ko
          ? "외부 작업은 전용 작업 디렉터리와 샌드박스 안에서만 실행됩니다."
          : "Every remote task stays inside a per-context sandboxed workdir."
      }
    >
      <div className="ab-picture">
        <div className="ab-stat-wrap">
          <div className="ab-stat-figure">
            <span>100%</span>
            <span className="ab-stat-sub">sandboxed</span>
          </div>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              color: "#7f8799",
            }}
          >
            0 host socket exposure
          </span>
        </div>
      </div>
    </Tile>
  );
}

/* 3. Escrow Component */
function EscrowTile({ ko }: { ko: boolean }) {
  const [ref, width] = usePictureWidth();
  return (
    <Tile
      area="escrow"
      title={ko ? "에스크로 원장 정산." : "Dual-signed escrow."}
      copy={
        ko
          ? "요청 시 크레딧을 보관하고 완료 영수증 검증 후 지급합니다."
          : "Credits hold on dispatch and release only after dual-signed receipts verify."
      }
    >
      <div ref={ref} className="ab-picture">
        <Stage<StepState>
          width={width}
          height={186}
          theme="light"
          play="once"
          initial={{ step: 3 }}
          poster={{ step: 3 }}
          script={onceScript(3)}
          className="ab-stage"
        >
          {(s) => (
            <div className="ab-escrow-card">
              {[
                { label: "Hold buyer credits", meta: "20 cr" },
                { label: "Sign Ed25519 receipt", meta: "ext/credits/v1" },
                { label: "Capture to provider", meta: "+20 cr" },
              ].map((item, idx) => (
                <div key={item.label} className="ab-escrow-row">
                  <span className="ab-escrow-left">
                    <Check
                      size={14}
                      pending={s.step === idx}
                      on={s.step >= idx + 1}
                    />
                    <span>{item.label}</span>
                  </span>
                  <span className="ab-escrow-meta">{item.meta}</span>
                </div>
              ))}
            </div>
          )}
        </Stage>
      </div>
    </Tile>
  );
}

/* 4. Runners Collection */
const RUNNER_ROWS = [
  ["claude", "codex", "gemini", "agy"],
  ["cursor", "opencode", "aider", "goose"],
  ["remote-a2a", "mailbox", "exec", "custom yaml"],
];

function RunnersTile({ ko }: { ko: boolean }) {
  return (
    <Tile
      area="runners"
      title={ko ? "15개 CLI · 원격 러너." : "Fifteen runners."}
      copy={
        ko
          ? "선언형 YAML부터 상용 코딩 에이전트까지 한 허브로 묶습니다."
          : "Wire coding CLIs, mailboxes, or custom YAML agents into one local hub."
      }
    >
      <div className="ab-picture">
        <div className="ab-runners-wrap" aria-hidden="true">
          {RUNNER_ROWS.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className="ab-runner-track"
              style={{ marginLeft: rowIdx === 1 ? -18 : rowIdx === 2 ? -6 : 0 }}
            >
              {row.map((name) => (
                <span
                  key={name}
                  className="ab-runner-pill"
                  data-featured={(name === "claude" || name === "custom yaml") || undefined}
                >
                  {name}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Tile>
  );
}

/* 5. Routing Diagram */
function RoutingTile({ ko }: { ko: boolean }) {
  const [ref, width] = usePictureWidth();
  return (
    <Tile
      area="routing"
      title={ko ? "양방향 MCP & 릴레이." : "MCP & Relay mesh."}
      copy={
        ko
          ? "로컬 stdio MCP와 아웃바운드 릴레이 제어 채널을 동시에 엽니다."
          : "Expose spaces to local IDEs over MCP and browsers via outbound relay."
      }
    >
      <div ref={ref} className="ab-picture">
        <Stage<StepState>
          width={width}
          height={186}
          theme="light"
          play="once"
          initial={{ step: 1 }}
          poster={{ step: 1 }}
          script={onceScript(1)}
          className="ab-stage"
        >
          {(s, rect) => {
            const hub = rect("hub");
            const mcp = rect("mcp");
            const relay = rect("relay");
            const w = width;
            return (
              <>
                <div
                  data-target="hub"
                  className="ab-node ab-node--hub"
                  style={{ left: 26, top: 68 }}
                >
                  axpace hub
                </div>
                <div
                  data-target="mcp"
                  className="ab-node"
                  style={{ left: Math.max(176, w - 132), top: 28 }}
                >
                  local mcp
                </div>
                <div
                  data-target="relay"
                  className="ab-node"
                  style={{ left: Math.max(176, w - 132), top: 108 }}
                >
                  outbound relay
                </div>

                {hub.width > 0 && mcp.width > 0 && (
                  <Connector
                    show={s.step >= 1}
                    from={{ x: hub.x + hub.width + 4, y: hub.y + hub.height / 2 }}
                    to={{ x: mcp.x - 4, y: mcp.y + mcp.height / 2 }}
                    route="step"
                    arrow
                  />
                )}
                {hub.width > 0 && relay.width > 0 && (
                  <Connector
                    show={s.step >= 1}
                    from={{ x: hub.x + hub.width + 4, y: hub.y + hub.height / 2 }}
                    to={{ x: relay.x - 4, y: relay.y + relay.height / 2 }}
                    route="step"
                    arrow
                  />
                )}
              </>
            );
          }}
        </Stage>
      </div>
    </Tile>
  );
}

export function AxpaceBento({ ko }: { ko: boolean }) {
  return (
    <div className="axpace-bento">
      <div className="ab-grid">
        <DiscoveryTile ko={ko} />
        <IsolationTile ko={ko} />
        <EscrowTile ko={ko} />
        <RunnersTile ko={ko} />
        <RoutingTile ko={ko} />
      </div>
    </div>
  );
}

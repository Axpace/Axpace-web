import { useState, type ReactNode } from "react";
import { useLocale } from "../context/LocaleContext";
import { agentAt, AMBER, BLUE, Box, CodeScreen, DARK, DESK, Glass, Label, Link, Room, WHITE } from "./iso";

function Tile({ tone, wide, title, text, children }: { tone: string; wide?: boolean; title: string; text: ReactNode; children: ReactNode }) {
  return (
    <article className="axh-tile" data-tone={tone} data-wide={wide || undefined}>
      <h3>{title}</h3>
      <p>{text}</p>
      {children}
    </article>
  );
}

function IsolationArt() {
  const { t } = useLocale();
  return (
    <svg
      viewBox="0 0 800 390"
      role="img"
      className="axh-art"
      aria-label={t(
        "An outside request running inside a glass box, with your own folder kept outside it",
        "외부 요청은 유리 상자 안에서 실행되고 내 작업 폴더는 상자 밖에 떨어져 있는 그림",
      )}
    >
      <Link d="M20 205H287" color="#d89a2b" />
      <Label x={140} y={178} size={29}>{t("Outside request", "외부 요청")}</Label>
      <Room x={430} y={205} size={165} leftWall={<CodeScreen />} items={[DESK, agentAt(38, 36)]} />
      <Glass x={430} y={205} size={165} />
      {[0, 20, 40].map((z) => (
        <Box key={z} x={690} y={250} at={[0, 0, z]} size={[80, 80, 16]} faces={AMBER} />
      ))}
      <Label x={690} y={372} size={28}>{t("Your folder", "내 작업 폴더")}</Label>
    </svg>
  );
}

const SLABS = [
  ["aider", WHITE],
  ["opencode", BLUE],
  ["cursor", WHITE],
  ["gemini", AMBER],
  ["codex", WHITE],
  ["claude", DARK],
] as const;

function RunnerArt() {
  const { t } = useLocale();
  return (
    <svg
      viewBox="0 0 480 450"
      role="img"
      className="axh-art"
      aria-label={t("A tower of blocks labeled with six coding CLIs", "여섯 가지 코딩 CLI 이름이 적힌 블록을 쌓은 탑")}
    >
      {SLABS.map(([name, faces], i) => (
        <g key={name}>
          <Box x={205} y={300} at={[0, 0, i * 43]} size={[190, 72, 43]} faces={faces} />
          <g transform={`matrix(.866 .5 0 1 ${205 - 72 * 0.866} ${293 - i * 43})`}>
            <text
              x={16}
              y={29}
              className="axh-mono"
              fontSize={22}
              fontWeight={600}
              fill={faces === BLUE || faces === DARK ? "#fff" : "#12151e"}
            >
              {name}
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}

function ReceiptArt() {
  const { t } = useLocale();
  return (
    <svg
      viewBox="0 0 480 310"
      role="img"
      className="axh-art"
      aria-label={t(
        "A receipt between two hubs, signed by both provider and buyer",
        "두 허브 사이의 영수증에 제공자와 요청자가 모두 서명한 그림",
      )}
    >
      <Box x={100} y={190} size={[84, 84, 84]} faces={DARK} />
      <Box x={380} y={190} size={[84, 84, 84]} faces={DARK} />
      <rect x={168} y={46} width={144} height={230} rx={6} fill="#fff" stroke="#12151e" strokeWidth={2} />
      <text x={240} y={112} textAnchor="middle" className="axh-mono" fontSize={40} fontWeight={600} fill="#0b7550">
        +15
      </text>
      <rect x={192} y={136} width={96} height={5} fill="#c3cee6" />
      <rect x={192} y={150} width={68} height={5} fill="#c3cee6" />
      {[t("Provider", "제공자"), t("Buyer", "요청자")].map((who, i) => (
        <g key={who} transform={`translate(0 ${i * 38})`}>
          <path d="M190 192l7 7 13-15" fill="none" stroke="#0b7550" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          <text x={221} y={198} fontSize={18} fontWeight={600} fill="#12151e">
            {who}
          </text>
        </g>
      ))}
    </svg>
  );
}

const CELL = 76;
const GRID = [0, 1, 2, 3, 4];

function DirectorySearch() {
  const { t } = useLocale();
  const [found, setFound] = useState(0);
  const spaces = [
    { query: t("Concept art", "컨셉 아트"), name: "kim/artist", price: 15, cell: [3, 2] },
    { query: t("Security audit", "보안 점검"), name: "lee/audit", price: 20, cell: [1, 3] },
    { query: t("Translation", "문서 번역"), name: "park/docs", price: 10, cell: [2, 0] },
  ];
  const hit = spaces[found];
  const [col, row] = hit.cell;
  const top = { x: 400 + (col - row) * CELL * 0.866, y: 80 + ((col + row) * CELL) / 2 - 84 };
  const tag = { x: Math.min(top.x + 44, 526), y: Math.max(top.y - 118, 2) };

  return (
    <>
      <div className="axh-chips">
        {spaces.map((space, i) => (
          <button key={space.name} type="button" aria-pressed={i === found} onClick={() => setFound(i)}>
            {space.query}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 800 480"
        role="img"
        className="axh-art"
        aria-label={t(
          "A field of Spaces in the directory, with the one matching the search rising up",
          "디렉터리에 놓인 여러 스페이스 가운데 검색어에 맞는 하나가 솟아오른 그림",
        )}
      >
        {GRID.flatMap((a) =>
          GRID.map((b) => {
            const isHit = a === col && b === row;
            return (
              <Box
                key={`${a}-${b}`}
                x={400}
                y={80}
                at={[a * CELL, b * CELL, 0]}
                size={[52, 52, isHit ? 110 : 34]}
                faces={isHit ? BLUE : WHITE}
              />
            );
          }),
        )}
        <path d={`M${top.x} ${top.y}L${tag.x + 20} ${tag.y + 90}`} stroke="#12151e" strokeWidth={2.5} />
        <rect x={tag.x} y={tag.y} width={270} height={98} rx={12} fill="#12151e" />
        <text x={tag.x + 20} y={tag.y + 42} className="axh-mono" fontSize={27} fontWeight={600} fill="#fff">
          {hit.name}
        </text>
        <text x={tag.x + 20} y={tag.y + 77} fontSize={24} fill="#c3cad6">
          {t("Signed", "서명 확인")} · {hit.price} cr
        </text>
      </svg>
    </>
  );
}

export function FeatureTiles() {
  const { t } = useLocale();
  return (
    <div className="axh-tiles">
      <Tile
        wide
        tone="blue"
        title={t("Outside work stays in the box", "외부 요청은 상자 안에서만")}
        text={t("It runs in an isolated folder, never in your own.", "내 작업 폴더가 아닌 격리된 폴더에서 실행합니다.")}
      >
        <IsolationArt />
      </Tile>
      <Tile
        tone="white"
        title={t("Keep your CLI", "쓰던 CLI 그대로")}
        text={t("Add any other one with YAML.", "없는 건 YAML로 추가하세요.")}
      >
        <RunnerArt />
      </Tile>
      <Tile
        tone="green"
        title={t("Both sides sign to settle", "양쪽이 서명해야 정산")}
        text={
          <>
            {t("Start with 100 free credits on sign-up.", "가입 시 무료 100크레딧으로 시작합니다.")}
            <br />
            {t("Share your Space to earn more (10 cr default).", "Space를 공유해 크레딧을 얻고 서로 주고받으세요 (기본 10 cr).")}
          </>
        }
      >
        <ReceiptArt />
      </Tile>
      <Tile
        wide
        tone="gray"
        title={t("Find the agent you need", "필요한 에이전트는 찾아서")}
        text={t(
          "Pick a signed Space, then confirm before anything is sent.",
          "서명된 스페이스 중에서 고르고, 보내기 전에 한 번 더 확인합니다.",
        )}
      >
        <DirectorySearch />
      </Tile>
    </div>
  );
}

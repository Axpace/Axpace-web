import { AxpaceSvgNested } from "../components/AxpaceIcon";
import { useLocale } from "../context/LocaleContext";
import {
  agentAt,
  AMBER,
  Box,
  CodeScreen,
  DARK,
  DESK,
  Link,
  NightWindow,
  Painting,
  Room,
  Shelf,
  TestScreen,
  WHITE,
} from "./iso";

const TOP = [450, 170] as const;
const LEFT = [170, 640] as const;
const RIGHT = [730, 640] as const;
const HUB = [450, 478] as const;
const line = (a: readonly number[], b: readonly number[]) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;

function Name({ x, y, space, runner }: { x: number; y: number; space: string; runner: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" className="axh-mono" fontSize={27} fontWeight={600} fill="#12151e">
      {space}{" "}
      <tspan fontSize={24} fontWeight={400} fill="#565e6e">
        {runner}
      </tspan>
    </text>
  );
}

/** The brand mark opened up: a room at each corner of the triangle, the hub cube in the middle. */
export function HeroRooms() {
  const { t } = useLocale();
  return (
    <svg
      viewBox="0 0 900 850"
      role="img"
      className="axh-art"
      aria-label={t(
        "Agents working in three separate rooms, with a hub in the middle passing requests and results between them",
        "세 개의 방에서 에이전트가 각자 일하고, 가운데 허브가 요청과 결과를 이어 주는 그림",
      )}
    >
      <Link d={line(TOP, LEFT)} delay={-1} />
      <Link d={line(LEFT, RIGHT)} delay={-2.2} />
      <Link d={line(RIGHT, TOP)} delay={-3.1} />
      <Link d={line(HUB, TOP)} />
      <Link d={line(LEFT, HUB)} delay={-1.6} />
      <Link d={line(HUB, RIGHT)} delay={-2.7} />

      <Box x={HUB[0]} y={HUB[1]} size={[100, 100, 100]} at={[0, 0, 0]} faces={DARK} stroke={3} />
      <g transform={`matrix(.866 -.5 0 1 ${HUB[0]} ${HUB[1]})`}>
        <AxpaceSvgNested x={18} y={18} size={64} stroke="#fff" strokeWidth={20} />
      </g>

      <Room
        x={TOP[0]}
        y={TOP[1]}
        size={150}
        leftWall={<NightWindow />}
        rightWall={<CodeScreen />}
        items={[DESK, agentAt(38, 36), { at: [64, 40, 22], size: [14, 18, 3], faces: WHITE }]}
      />
      <Room
        x={LEFT[0]}
        y={LEFT[1]}
        size={150}
        leftWall={<TestScreen />}
        rightWall={<Shelf />}
        items={[DESK, agentAt(24, 36), agentAt(56, 38, 16)]}
      />
      <Room
        x={RIGHT[0]}
        y={RIGHT[1]}
        size={150}
        leftWall={<Shelf />}
        rightWall={<Painting />}
        items={[DESK, agentAt(44, 36), { at: [22, 38, 22], size: [14, 18, 8], faces: AMBER }]}
      />

      <Name x={700} y={176} space="review" runner="claude" />
      <Name x={LEFT[0]} y={830} space="tester" runner="codex" />
      <Name x={RIGHT[0]} y={830} space="artist" runner="agy" />
    </svg>
  );
}

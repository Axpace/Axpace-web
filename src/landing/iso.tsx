import type { ReactNode } from "react";

/** Isometric drawing helpers for the landing illustrations. */
const COS30 = 0.866;
const LINE = "#12151e";

export type Faces = readonly [top: string, left: string, right: string];
type Point = readonly [number, number];

export const BLUE: Faces = ["#6c93f5", "#1e4fd6", "#3a69e8"];
export const WHITE: Faces = ["#ffffff", "#c3cee6", "#dde4f3"];
export const AMBER: Faces = ["#fbe3ae", "#d89a2b", "#f2b84b"];
export const DARK: Faces = ["#3a404c", "#12151e", "#232833"];
export const IDLE: Faces = ["#e6eaf1", "#aeb7c5", "#c9d1de"];

const round = (n: number) => Math.round(n * 10) / 10;
const toPoints = (pts: readonly Point[]) => pts.map(([x, y]) => `${round(x)},${round(y)}`).join(" ");

export function Poly({ pts, fill, width = 2 }: { pts: readonly Point[]; fill: string; width?: number }) {
  return <polygon points={toPoints(pts)} fill={fill} stroke={LINE} strokeWidth={width} strokeLinejoin="round" />;
}

interface BoxProps {
  /** Screen position of the local origin. */
  x: number;
  y: number;
  /** Local position and size on the isometric grid. */
  at?: readonly [u: number, v: number, z: number];
  size: readonly [du: number, dv: number, h: number];
  scale?: number;
  faces: Faces;
  stroke?: number;
}

export function Box({ x, y, at = [0, 0, 0], size, scale = 1, faces, stroke = 2 }: BoxProps) {
  const [u, v, z] = at;
  const [du, dv, h] = size;
  const p = (a: number, b: number, c: number): Point => [
    x + (a - b) * COS30 * scale,
    y + ((a + b) / 2 - c) * scale,
  ];
  const back = p(u, v, z + h);
  const left = p(u, v + dv, z + h);
  const right = p(u + du, v, z + h);
  const front = p(u + du, v + dv, z + h);
  const base = p(u + du, v + dv, z);
  return (
    <>
      <Poly pts={[left, front, base, p(u, v + dv, z)]} fill={faces[1]} width={stroke} />
      <Poly pts={[front, right, p(u + du, v, z), base]} fill={faces[2]} width={stroke} />
      <Poly pts={[left, back, right, front]} fill={faces[0]} width={stroke} />
    </>
  );
}

type Item = Pick<BoxProps, "at" | "size" | "faces">;

export const DESK: Item = { at: [18, 30, 0], size: [64, 34, 22], faces: WHITE };
export const agentAt = (u: number, v: number, size = 22, faces: Faces = BLUE): Item => ({
  at: [u, v, 22],
  size: [size, size, size],
  faces,
});

/** An open room: two back walls (each a 100 by 100 drawing surface), a floor, and items on it. */
export function Room({
  x,
  y,
  size,
  leftWall,
  rightWall,
  items,
}: {
  x: number;
  y: number;
  size: number;
  leftWall?: ReactNode;
  rightWall?: ReactNode;
  items: readonly Item[];
}) {
  const c = COS30 * size;
  const h = size / 2;
  return (
    <>
      <Poly pts={[[x - c, y - h], [x, y - size], [x, y], [x - c, y + h]]} fill="#e9eef9" />
      <Poly pts={[[x, y - size], [x + c, y - h], [x + c, y + h], [x, y]]} fill="#ffffff" />
      <Poly pts={[[x - c, y + h], [x, y], [x + c, y + h], [x, y + size]]} fill="#d5dff6" />
      <g transform={`matrix(${c / 100} ${-size / 200} 0 ${size / 100} ${x - c} ${y - h})`}>{leftWall}</g>
      <g transform={`matrix(${c / 100} ${size / 200} 0 ${size / 100} ${x} ${y - size})`}>{rightWall}</g>
      {items.map((item, i) => (
        <Box key={i} x={x} y={y} scale={size / 100} stroke={1.6} {...item} />
      ))}
    </>
  );
}

/** Translucent front walls that close a room. */
export function Glass({ x, y, size }: { x: number; y: number; size: number }) {
  const c = COS30 * size;
  const h = size / 2;
  const common = { fill: BLUE[0], stroke: BLUE[1], strokeWidth: 4, strokeLinejoin: "round" } as const;
  return (
    <>
      <polygon {...common} fillOpacity={0.2} points={toPoints([[x - c, y - h], [x, y], [x, y + size], [x - c, y + h]])} />
      <polygon {...common} fillOpacity={0.1} points={toPoints([[x, y], [x + c, y - h], [x + c, y + h], [x, y + size]])} />
    </>
  );
}

const Bar = ({ x, y, w, fill }: { x: number; y: number; w: number; fill: string }) => (
  <rect x={x} y={y} width={w} height={4} rx={1.5} fill={fill} />
);

const Check = ({ d }: { d: string }) => (
  <path d={d} fill="none" stroke="#5fd09b" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
);

const Screen = ({ children }: { children?: ReactNode }) => (
  <>
    <rect x={16} y={18} width={68} height={46} rx={3} fill={LINE} />
    {children}
  </>
);

export const CodeScreen = ({ on = true }: { on?: boolean }) => (
  <Screen>
    <g className="axh-fade" opacity={on ? 1 : 0}>
      <Bar x={23} y={26} w={34} fill="#8fa0bf" />
      <Bar x={23} y={34} w={46} fill="#5fd09b" />
      <Bar x={23} y={42} w={28} fill="#5fd09b" />
      <Bar x={23} y={50} w={40} fill="#8fa0bf" />
    </g>
  </Screen>
);

export const TestScreen = () => (
  <Screen>
    {[29, 41, 53].map((y) => (
      <g key={y}>
        <Check d={`M24 ${y}l4 4 7-8`} />
        <Bar x={42} y={y - 2} w={32} fill="#8fa0bf" />
      </g>
    ))}
  </Screen>
);

export const Painting = () => (
  <>
    <rect x={16} y={16} width={68} height={50} rx={2} fill="#fff" stroke={LINE} strokeWidth={2} />
    <circle cx={64} cy={32} r={7} fill="#f2b84b" />
    <path d="M18 64 38 36 52 54 60 46 82 64Z" fill="#1e4fd6" />
  </>
);

export const NightWindow = () => (
  <>
    <rect x={26} y={20} width={48} height={36} rx={2} fill="#1b2b5e" stroke={LINE} strokeWidth={2} />
    <path d="M56 27a10 10 0 1 0 8 14a8 8 0 0 1-8-14Z" fill="#f7e3a8" />
  </>
);

export const Shelf = () => (
  <>
    <rect x={18} y={34} width={60} height={4} fill={LINE} />
    <rect x={24} y={18} width={8} height={16} fill="#1e4fd6" />
    <rect x={34} y={14} width={7} height={20} fill="#8fa0bf" />
    <rect x={43} y={20} width={9} height={14} fill="#f2b84b" />
  </>
);

/** A connection line with one packet travelling along it. */
export function Link({
  d,
  delay = 0,
  active = true,
  color = "#1e4fd6",
}: {
  d: string;
  delay?: number;
  active?: boolean;
  color?: string;
}) {
  return (
    <>
      <path d={d} stroke="#aab6cf" strokeWidth={2.5} fill="none" />
      <path
        className="axh-packet"
        d={d}
        pathLength={100}
        stroke={color}
        strokeWidth={9}
        strokeLinecap="round"
        strokeDasharray="5 95"
        strokeDashoffset={-45}
        fill="none"
        opacity={active ? 1 : 0}
        style={{ animationDelay: `${delay}s` }}
      />
    </>
  );
}

export function Label({ x, y, size = 27, children }: { x: number; y: number; size?: number; children: ReactNode }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={600} fill={LINE}>
      {children}
    </text>
  );
}

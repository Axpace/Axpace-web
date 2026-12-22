const ICON_LINES: ReadonlyArray<[number, number, number, number]> = [
  [200, 48, 40, 328],
  [200, 48, 360, 328],
  [40, 328, 360, 328],
  [200, 48, 200, 168],
  [40, 328, 141.2, 270],
  [360, 328, 258.8, 270],
  [200, 168, 141.2, 202],
  [200, 168, 258.8, 202],
  [141.2, 202, 141.2, 270],
  [258.8, 202, 258.8, 270],
  [141.2, 270, 200, 304],
  [258.8, 270, 200, 304],
  [141.2, 202, 200, 236],
  [258.8, 202, 200, 236],
  [200, 236, 200, 304],
];

function defaultStrokeForSize(size: number): number {
  if (size <= 20) return 22;
  if (size <= 36) return 16;
  if (size <= 64) return 12;
  return 8;
}

export interface AxpaceIconProps {
  size?: number;
  withBackground?: boolean;
  strokeWidth?: number;
  className?: string;
}

export function AxpaceIcon({
  size = 24,
  withBackground = false,
  strokeWidth,
  className,
}: AxpaceIconProps) {
  const sw = strokeWidth ?? defaultStrokeForSize(size);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 400 400"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      {withBackground && <rect x="0" y="0" width="400" height="400" rx="48" fill="#0D0E11" />}
      <g
        fill="none"
        stroke={withBackground ? "#FFFFFF" : "currentColor"}
        strokeWidth={sw}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {ICON_LINES.map(([x1, y1, x2, y2], idx) => (
          <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
      </g>
    </svg>
  );
}

export function AxpaceSvgNested({
  x,
  y,
  size,
  stroke = "var(--tile-glyph)",
  strokeWidth = 18,
}: {
  x: number;
  y: number;
  size: number;
  stroke?: string;
  strokeWidth?: number;
}) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 400 400" aria-hidden="true">
      <g
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {ICON_LINES.map(([x1, y1, x2, y2], idx) => (
          <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
      </g>
    </svg>
  );
}

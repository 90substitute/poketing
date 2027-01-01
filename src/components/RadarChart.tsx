import type { RadarAxis } from '../types/poketing';

interface RadarChartProps {
  axes: RadarAxis[];
  size?: number;
}

export function RadarChart({ axes, size = 240 }: RadarChartProps) {
  const cx = size / 2;
  const cy = size / 2 + 4;
  const radius = size * 0.32;
  const count = axes.length;

  const getPoint = (index: number, ratio: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
    };
  };

  const buildPolygon = (ratios: number[]) =>
    ratios
      .map((r, i) => {
        const pt = getPoint(i, r);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const rings = [0.33, 0.66, 1.0];
  const dataPoints = axes.map((a, i) => getPoint(i, a.score / 100));
  const dataPolygon = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className="mx-auto block select-none overflow-visible"
      role="img"
      aria-label="5축 얼굴·분위기 레이더 차트"
    >
      {/* Concentric pentagon grid */}
      {rings.map((ring) => (
        <polygon
          key={ring}
          points={buildPolygon(Array(count).fill(ring))}
          fill={ring === 1 ? '#FAF8F4' : 'none'}
          stroke="#E2DBCD"
          strokeWidth={ring === 1 ? 1.4 : 1}
        />
      ))}

      {/* Spokes */}
      {axes.map((axis, i) => {
        const outer = getPoint(i, 1);
        return (
          <line
            key={axis.key}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            stroke="#E7E1D5"
            strokeWidth={1}
          />
        );
      })}

      {/* Data polygon */}
      <polygon
        points={dataPolygon}
        fill="rgba(229, 72, 63, 0.17)"
        stroke="#E5483F"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />

      {/* Vertex dots */}
      {dataPoints.map((pt, i) => (
        <circle
          key={axes[i].key}
          cx={pt.x}
          cy={pt.y}
          r={3.5}
          fill="#E5483F"
          stroke="#FFFFFF"
          strokeWidth={1.5}
        />
      ))}

      {/* Axis Labels */}
      {axes.map((axis, i) => {
        const labelPt = getPoint(i, 1.32);
        const anchor =
          Math.abs(labelPt.x - cx) < 10
            ? 'middle'
            : labelPt.x < cx
              ? 'end'
              : 'start';
        const dy = labelPt.y < cy - radius * 0.6 ? -2 : labelPt.y > cy + radius * 0.6 ? 8 : 3;

        return (
          <g key={`lbl-${axis.key}`}>
            <text
              x={labelPt.x}
              y={labelPt.y + dy}
              textAnchor={anchor}
              fill="#393F4A"
              fontSize={11}
              fontWeight={700}
            >
              {axis.label}
            </text>
            <text
              x={labelPt.x}
              y={labelPt.y + dy + 12}
              textAnchor={anchor}
              fill="#E5483F"
              fontSize={10}
              fontWeight={700}
              className="font-mono-num"
            >
              {axis.score}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

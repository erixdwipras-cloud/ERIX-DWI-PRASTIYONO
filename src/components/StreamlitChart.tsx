import { useMemo, useState } from 'react';
import type { DataRow } from '../types/stremlate.ts';

interface StreamlitChartProps {
  type: 'line_chart' | 'bar_chart' | 'area_chart';
  rows: DataRow[];
  xKey: string;
  yKeys: string[];
}

const SERIES_COLORS = ['#E11D48', '#0284C7', '#059669', '#D97706'];

interface AggregatedPoint {
  label: string;
  values: Record<string, number>;
}

export function StreamlitChart({ type, rows, xKey, yKeys }: StreamlitChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const numericYKeys = useMemo(() => {
    if (yKeys.length > 0) return yKeys;
    const sample = rows[0];
    if (!sample) return [];
    return Object.keys(sample)
      .filter((k) => k !== xKey && typeof sample[k] === 'number')
      .slice(0, 2);
  }, [rows, xKey, yKeys]);

  const points: AggregatedPoint[] = useMemo(() => {
    if (rows.length === 0 || numericYKeys.length === 0) return [];
    const grouped = new Map<string, { sums: Record<string, number>; counts: Record<string, number> }>();

    for (const row of rows) {
      const xVal = String(row[xKey] ?? '');
      if (!grouped.has(xVal)) {
        grouped.set(xVal, { sums: {}, counts: {} });
      }
      const entry = grouped.get(xVal)!;
      for (const yk of numericYKeys) {
        const raw = row[yk];
        if (raw === '' || raw === null || raw === undefined || typeof raw === 'boolean') continue;
        const num = Number(raw);
        if (Number.isFinite(num)) {
          entry.sums[yk] = (entry.sums[yk] ?? 0) + num;
          entry.counts[yk] = (entry.counts[yk] ?? 0) + 1;
        }
      }
    }

    return Array.from(grouped.entries()).map(([label, entry]) => {
      const values: Record<string, number> = {};
      for (const yk of numericYKeys) {
        const count = entry.counts[yk] ?? 0;
        if (count === 0) continue;
        const isRate =
          yk.includes('persen') ||
          yk.includes('konversi') ||
          yk.includes('akurasi') ||
          yk.includes('efisiensi') ||
          yk.includes('latensi') ||
          yk.includes('loss') ||
          yk.includes('amoniak') ||
          yk.includes('batas');
        const total = entry.sums[yk] ?? 0;
        values[yk] = isRate ? Number((total / count).toFixed(4)) : Number(total.toFixed(2));
      }
      return { label, values };
    });
  }, [rows, xKey, numericYKeys]);

  if (points.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        Tidak ada data yang cocok dengan filter saat ini.
      </div>
    );
  }

  const width = 760;
  const height = 270;
  const padLeft = 54;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 38;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  let maxVal = 0;
  for (const pt of points) {
    for (const yk of numericYKeys) {
      const v = pt.values[yk];
      if (typeof v === 'number' && v > maxVal) maxVal = v;
    }
  }
  if (maxVal <= 0) maxVal = 10;
  const niceMax = maxVal * 1.12;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    ratio: t,
    value: niceMax * t,
    y: padTop + innerH - t * innerH,
  }));

  const getX = (idx: number): number => {
    if (points.length === 1) return padLeft + innerW / 2;
    if (type === 'bar_chart') {
      const slot = innerW / points.length;
      return padLeft + slot * idx + slot / 2;
    }
    return padLeft + (idx / (points.length - 1)) * innerW;
  };

  const getY = (val: number): number => {
    return padTop + innerH - (val / niceMax) * innerH;
  };

  const formatTick = (val: number): string => {
    if (val >= 1000) return `${(val / 1000).toFixed(1)}k`;
    if (val > 0 && val < 0.2) return val.toFixed(3);
    if (val > 0 && val < 10) return val.toFixed(2);
    return Math.round(val).toString();
  };

  const activePoint = hoveredIndex !== null ? points[hoveredIndex] : null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          {numericYKeys.map((yk, idx) => (
            <div key={yk} className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span
                className="inline-block h-2.5 w-2.5 rounded-xs"
                style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
              />
              <span>{yk.replace(/_/g, ' ')}</span>
            </div>
          ))}
        </div>
        {activePoint && (
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 tabular-nums dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-white">{activePoint.label}</span>
            {numericYKeys.map((yk, idx) => {
              const v = activePoint.values[yk];
              if (typeof v !== 'number') return null;
              return (
                <span key={yk} className="flex items-center gap-1.5 font-mono">
                  <span
                    className="inline-block h-2 w-2 rounded-xs"
                    style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
                  />
                  {v.toLocaleString('id-ID', { maximumFractionDigits: 4 })}
                </span>
              );
            })}
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-64 w-full min-w-[460px] select-none"
          role="img"
          aria-label={`Grafik ${type} untuk ${numericYKeys.join(', ')}`}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick) => (
            <g key={tick.ratio}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth={1}
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-400 font-mono text-[11px] tabular-nums dark:fill-slate-500"
              >
                {formatTick(tick.value)}
              </text>
            </g>
          ))}

          {/* X-axis labels */}
          {points.map((pt, idx) => {
            if (points.length > 14 && idx % 2 === 1 && hoveredIndex !== idx) {
              return null;
            }
            return (
              <text
                key={pt.label}
                x={getX(idx)}
                y={height - 10}
                textAnchor="middle"
                className={`font-sans text-[11px] ${
                  hoveredIndex === idx
                    ? 'fill-slate-900 font-semibold dark:fill-white'
                    : 'fill-slate-500 dark:fill-slate-400'
                }`}
              >
                {pt.label}
              </text>
            );
          })}

          {/* Series rendering */}
          {type === 'bar_chart' ? (
            points.map((pt, idx) => {
              const slotW = innerW / points.length;
              const groupW = Math.min(48, slotW * 0.68);
              const barW = groupW / numericYKeys.length;
              const startX = getX(idx) - groupW / 2;

              return (
                <g key={pt.label}>
                  {numericYKeys.map((yk, sIdx) => {
                    const val = pt.values[yk];
                    if (typeof val !== 'number') return null;
                    const barY = getY(val);
                    const barH = Math.max(2, padTop + innerH - barY);
                    const color = SERIES_COLORS[sIdx % SERIES_COLORS.length];
                    return (
                      <rect
                        key={yk}
                        x={startX + sIdx * barW + 1}
                        y={barY}
                        width={Math.max(4, barW - 2)}
                        height={barH}
                        rx={3}
                        fill={color}
                        opacity={hoveredIndex === null || hoveredIndex === idx ? 0.92 : 0.45}
                      />
                    );
                  })}
                </g>
              );
            })
          ) : (
            numericYKeys.map((yk, sIdx) => {
              const color = SERIES_COLORS[sIdx % SERIES_COLORS.length];
              const coords = points
                .map((pt, idx) => {
                  const v = pt.values[yk];
                  if (typeof v !== 'number') return null;
                  return { idx, x: getX(idx), y: getY(v) };
                })
                .filter((c): c is { idx: number; x: number; y: number } => c !== null);

              if (coords.length === 0) return null;

              const linePath = coords
                .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
                .join(' ');
              const baselineY = padTop + innerH;
              const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baselineY} L ${coords[0].x.toFixed(1)} ${baselineY} Z`;

              return (
                <g key={yk}>
                  {type === 'area_chart' && (
                    <path d={areaPath} fill={color} opacity={0.14} />
                  )}
                  <path
                    d={linePath}
                    fill="none"
                    stroke={color}
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {coords.map((c) => (
                    <circle
                      key={c.idx}
                      cx={c.x}
                      cy={c.y}
                      r={hoveredIndex === c.idx ? 5 : 3}
                      fill={color}
                      className="stroke-white dark:stroke-slate-900"
                      strokeWidth={hoveredIndex === c.idx ? 2 : 1.5}
                    />
                  ))}
                </g>
              );
            })
          )}

          {/* Hover vertical guide & interactive hit zones */}
          {hoveredIndex !== null && (
            <line
              x1={getX(hoveredIndex)}
              y1={padTop}
              x2={getX(hoveredIndex)}
              y2={padTop + innerH}
              stroke="currentColor"
              className="text-slate-300 dark:text-slate-700"
              strokeDasharray="3 3"
              strokeWidth={1}
            />
          )}

          {points.map((pt, idx) => {
            const slotW = innerW / points.length;
            const zoneX =
              type === 'bar_chart'
                ? padLeft + slotW * idx
                : idx === 0
                  ? padLeft
                  : (getX(idx - 1) + getX(idx)) / 2;
            const nextX =
              type === 'bar_chart'
                ? padLeft + slotW * (idx + 1)
                : idx === points.length - 1
                  ? width - padRight
                  : (getX(idx) + getX(idx + 1)) / 2;
            return (
              <rect
                key={`hit_${pt.label}`}
                x={zoneX}
                y={padTop}
                width={Math.max(10, nextX - zoneX)}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoveredIndex(idx)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}

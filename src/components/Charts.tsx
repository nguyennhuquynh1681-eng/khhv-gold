import React, { useState } from 'react';
import { JournalEntry, SCALE_LABELS } from '../types/unichoice';
import { formatDateVN, formatShortDateVN } from '../utils/storage';

interface TooltipState {
  x: number;
  y: number;
  title: string;
  lines: string[];
}

export const ConfidenceConfusionChart: React.FC<{
  journals: JournalEntry[];
  height?: number;
}> = ({ journals, height = 250 }) => {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  if (!journals.length) {
    return (
      <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/40 px-5 py-10 text-center text-sm text-stone-600">
        Chưa có dữ liệu nhật ký để vẽ biểu đồ.
      </div>
    );
  }

  const width = 640;
  const padL = 40;
  const padR = 24;
  const padT = 20;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const n = journals.length;

  const getX = (i: number) => (n === 1 ? padL + plotW / 2 : padL + (i * plotW) / (n - 1));
  const getY = (val: number) => padT + plotH - ((val - 1) / 4) * plotH;

  const confPoints = journals.map((j, i) => `${getX(i)},${getY(Number(j.confidence))}`).join(' ');
  const conuPoints = journals.map((j, i) => `${getX(i)},${getY(Number(j.confusion))}`).join(' ');
  const step = n > 7 ? Math.ceil(n / 6) : 1;

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full overflow-visible">
        {[1, 2, 3, 4, 5].map((v) => {
          const y = getY(v);
          return (
            <g key={v}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#e7e5e4"
                strokeDasharray="3 3"
              />
              <text x={padL - 10} y={y + 4} textAnchor="end" fontSize="11" fontWeight="600" fill="#57534e">
                {v}
              </text>
            </g>
          );
        })}

        {n > 1 && (
          <>
            <polyline
              fill="none"
              stroke="#0f766e"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={confPoints}
            />
            <polyline
              fill="none"
              stroke="#ea580c"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={conuPoints}
            />
          </>
        )}

        {journals.map((j, i) => {
          const x = getX(i);
          const yConf = getY(Number(j.confidence));
          const yConu = getY(Number(j.confusion));
          const showLabel = i % step === 0 || i === n - 1;

          const showTip = (e: React.MouseEvent<SVGCircleElement>) => {
            setTooltip({
              x: e.clientX,
              y: e.clientY,
              title: `${formatDateVN(j.date)} · ${j.title}`,
              lines: [
                `Tự tin: ${j.confidence}/5 (${SCALE_LABELS[j.confidence]})`,
                `Phân vân: ${j.confusion}/5 (${SCALE_LABELS[j.confusion]})`,
              ],
            });
          };

          return (
            <g key={j.id}>
              {showLabel && (
                <text x={x} y={height - 12} textAnchor="middle" fontSize="11" fontWeight="500" fill="#57534e">
                  {formatShortDateVN(j.date)}
                </text>
              )}
              <circle
                cx={x}
                cy={yConf}
                r={5.5}
                fill="#0f766e"
                stroke="#ffffff"
                strokeWidth="2"
                className="cursor-pointer"
                onMouseEnter={showTip}
                onMouseMove={showTip}
                onMouseLeave={() => setTooltip(null)}
              />
              <circle
                cx={x}
                cy={yConu}
                r={5.5}
                fill="#ea580c"
                stroke="#ffffff"
                strokeWidth="2"
                className="cursor-pointer"
                onMouseEnter={showTip}
                onMouseMove={showTip}
                onMouseLeave={() => setTooltip(null)}
              />
            </g>
          );
        })}
      </svg>

      <div className="mt-3 flex flex-wrap items-center gap-5 text-xs font-medium text-stone-700">
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-4 rounded-full bg-teal-700" />
          Tự tin (1–5)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-4 rounded-full bg-orange-600" />
          Phân vân (1–5)
        </span>
      </div>

      {tooltip && (
        <div
          className="pointer-events-none fixed z-50 max-w-xs rounded-lg border border-amber-400/40 bg-stone-900 px-3 py-2 text-xs text-white shadow-xl"
          style={{
            left: Math.min(window.innerWidth - 260, tooltip.x + 12),
            top: Math.max(12, tooltip.y - 16),
          }}
        >
          <div className="font-semibold text-amber-300">{tooltip.title}</div>
          {tooltip.lines.map((line, idx) => (
            <div key={idx} className="mt-0.5">
              {line}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export interface TrendPoint {
  label: string;
  fullLabel: string;
  value: number;
}

export const SingleTrendChart: React.FC<{
  points: TrendPoint[];
  color: string;
  metricLabel: string;
  suffix?: string;
  fixedRange?: [number, number] | null;
}> = ({ points, color, metricLabel, suffix = '', fixedRange = null }) => {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  if (!points.length) {
    return (
      <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/40 px-5 py-8 text-center text-sm text-stone-600">
        Chưa có dữ liệu theo thời gian.
      </div>
    );
  }

  const width = 540;
  const height = 205;
  const padL = 38;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const n = points.length;

  const minVal = fixedRange ? fixedRange[0] : 0;
  const maxVal = fixedRange ? fixedRange[1] : Math.max(5, ...points.map((p) => p.value));
  const span = Math.max(1, maxVal - minVal);

  const getX = (i: number) => (n === 1 ? padL + plotW / 2 : padL + (i * plotW) / (n - 1));
  const getY = (v: number) => padT + plotH - ((v - minVal) / span) * plotH;

  const ticks = fixedRange ? [1, 2, 3, 4, 5] : [0, Math.round(maxVal / 2), maxVal];
  const poly = points.map((p, i) => `${getX(i)},${getY(p.value)}`).join(' ');
  const area =
    n > 1
      ? `M ${getX(0)},${getY(minVal)} L ${points.map((p, i) => `${getX(i)},${getY(p.value)}`).join(' L ')} L ${getX(n - 1)},${getY(minVal)} Z`
      : '';
  const step = n > 6 ? Math.ceil(n / 5) : 1;

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full overflow-visible">
        {ticks.map((t) => {
          const y = getY(t);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#e7e5e4" strokeDasharray="3 3" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fontWeight="600" fill="#57534e">
                {t}
              </text>
            </g>
          );
        })}

        {area && <path d={area} fill={color} fillOpacity="0.12" />}
        {n > 1 && (
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={poly}
          />
        )}

        {points.map((p, i) => {
          const x = getX(i);
          const y = getY(p.value);
          const showLabel = i % step === 0 || i === n - 1;
          const showTip = (e: React.MouseEvent<SVGCircleElement>) => {
            setTooltip({
              x: e.clientX,
              y: e.clientY,
              title: p.fullLabel,
              lines: [`${metricLabel}: ${p.value}${suffix}`],
            });
          };
          return (
            <g key={`${p.label}-${i}`}>
              {showLabel && (
                <text x={x} y={height - 10} textAnchor="middle" fontSize="10.5" fill="#57534e">
                  {p.label}
                </text>
              )}
              <circle
                cx={x}
                cy={y}
                r={5.2}
                fill={color}
                stroke="#ffffff"
                strokeWidth="2"
                className="cursor-pointer"
                onMouseEnter={showTip}
                onMouseMove={showTip}
                onMouseLeave={() => setTooltip(null)}
              />
            </g>
          );
        })}
      </svg>

      {tooltip && (
        <div
          className="pointer-events-none fixed z-50 max-w-xs rounded-lg border border-amber-400/40 bg-stone-900 px-3 py-2 text-xs text-white shadow-xl"
          style={{
            left: Math.min(window.innerWidth - 260, tooltip.x + 12),
            top: Math.max(12, tooltip.y - 16),
          }}
        >
          <div className="font-semibold text-amber-300">{tooltip.title}</div>
          {tooltip.lines.map((line, idx) => (
            <div key={idx} className="mt-0.5">
              {line}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const FrequencyBarChart: React.FC<{
  entries: [string, number][];
  color?: string;
}> = ({ entries, color = '#ea580c' }) => {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  if (!entries.length) {
    return (
      <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/40 px-5 py-8 text-center text-sm text-stone-600">
        Chưa ghi nhận lần thay đổi nào.
      </div>
    );
  }

  const width = 520;
  const height = 195;
  const padL = 36;
  const padR = 16;
  const padT = 20;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxVal = Math.max(3, ...entries.map((e) => e[1]));
  const barSlot = plotW / entries.length;
  const barW = Math.min(42, barSlot * 0.56);
  const tickStep = Math.max(1, Math.ceil(maxVal / 4));
  const ticks: number[] = [];
  for (let v = 0; v <= maxVal; v += tickStep) ticks.push(v);

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full overflow-visible">
        {ticks.map((v) => {
          const y = padT + plotH - (v / maxVal) * plotH;
          return (
            <g key={v}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#e7e5e4" strokeDasharray="3 3" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fontWeight="600" fill="#57534e">
                {v}
              </text>
            </g>
          );
        })}

        {entries.map(([label, val], idx) => {
          const x = padL + idx * barSlot + (barSlot - barW) / 2;
          const h = (val / maxVal) * plotH;
          const y = padT + plotH - h;
          const showTip = (e: React.MouseEvent<SVGRectElement>) => {
            setTooltip({
              x: e.clientX,
              y: e.clientY,
              title: label,
              lines: [`Số lần đổi: ${val}`],
            });
          };
          return (
            <g key={label}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={h}
                rx={6}
                fill={color}
                className="cursor-pointer transition-opacity hover:opacity-85"
                onMouseEnter={showTip}
                onMouseMove={showTip}
                onMouseLeave={() => setTooltip(null)}
              />
              <text x={x + barW / 2} y={y - 5} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1c1917">
                {val}
              </text>
              <text x={x + barW / 2} y={height - 12} textAnchor="middle" fontSize="10" fill="#57534e">
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      {tooltip && (
        <div
          className="pointer-events-none fixed z-50 max-w-xs rounded-lg border border-amber-400/40 bg-stone-900 px-3 py-2 text-xs text-white shadow-xl"
          style={{
            left: Math.min(window.innerWidth - 260, tooltip.x + 12),
            top: Math.max(12, tooltip.y - 16),
          }}
        >
          <div className="font-semibold text-amber-300">{tooltip.title}</div>
          {tooltip.lines.map((line, idx) => (
            <div key={idx} className="mt-0.5">
              {line}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

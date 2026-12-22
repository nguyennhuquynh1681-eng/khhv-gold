import React from 'react';
import { ComboScoreSummary, ConfidenceSeriesPoint } from '../utils/studentAnalytics';

export const OverloadBarChart: React.FC<{
  score: number;
  levelLabel: string;
}> = ({ score, levelLabel }) => {
  const clamped = Math.max(0, Math.min(100, score));
  const color =
    clamped >= 70 ? '#e11d48' : clamped >= 45 ? '#ea580c' : clamped >= 25 ? '#d97706' : '#0f766e';

  return (
    <div style={{ width: '100%' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 6,
          fontSize: 12,
        }}
      >
        <span style={{ fontWeight: 700, color: '#1c1917' }}>Chỉ số quá tải lựa chọn</span>
        <span style={{ fontWeight: 800, color }}>
          {clamped}/100 · {levelLabel}
        </span>
      </div>
      <div
        style={{
          width: '100%',
          height: 14,
          borderRadius: 999,
          background: '#f5f5f4',
          border: '1px solid #e7e5e4',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${clamped}%`,
            height: '100%',
            borderRadius: 999,
            background: `linear-gradient(90deg, #f59e0b 0%, ${color} 100%)`,
          }}
        />
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 4,
          fontSize: 10,
          color: '#78716c',
        }}
      >
        <span>0 (Ổn định)</span>
        <span>25 (Theo dõi)</span>
        <span>45 (Quá tải vừa)</span>
        <span>70+ (Quá tải cao)</span>
      </div>
    </div>
  );
};

export const ConfidenceComparisonSvg: React.FC<{
  series: ConfidenceSeriesPoint[];
  height?: number;
}> = ({ series, height = 190 }) => {
  if (series.length === 0) {
    return (
      <div
        style={{
          padding: '24px 16px',
          textAlign: 'center',
          fontSize: 12,
          color: '#78716c',
          background: '#fafaf9',
          border: '1px dashed #d6d3d1',
          borderRadius: 12,
        }}
      >
        Chưa có dữ liệu thay đổi mức độ tự tin trước và sau tư vấn.
      </div>
    );
  }

  const W = 540;
  const H = height;
  const padL = 36;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const count = series.length;
  const step = plotW / Math.max(count, 1);
  const barW = Math.min(44, Math.max(16, step * 0.55));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {[1, 2, 3, 4, 5].map((tick) => {
        const y = padT + plotH - (tick / 5) * plotH;
        return (
          <g key={tick}>
            <line
              x1={padL}
              y1={y}
              x2={W - padR}
              y2={y}
              stroke="#e7e5e4"
              strokeDasharray={tick === 5 ? undefined : '3 3'}
            />
            <text
              x={padL - 8}
              y={y + 4}
              textAnchor="end"
              fontSize="10"
              fill="#78716c"
              fontWeight="600"
            >
              {tick}
            </text>
          </g>
        );
      })}

      {series.map((pt, idx) => {
        const cx = padL + step * idx + step / 2;
        const barH = (Math.max(0, Math.min(5, pt.score)) / 5) * plotH;
        const y = padT + plotH - barH;
        const fill =
          pt.phase === 'after' ? '#0f766e' : pt.phase === 'before' ? '#f59e0b' : '#ea580c';
        return (
          <g key={`${pt.label}-${idx}`}>
            <rect x={cx - barW / 2} y={y} width={barW} height={barH} rx={5} fill={fill} />
            <text
              x={cx}
              y={y - 5}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="700"
              fill="#1c1917"
            >
              {pt.score}/5
            </text>
            <text
              x={cx}
              y={H - 12}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#57534e"
            >
              {pt.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const ComboScoreBarSvg: React.FC<{
  combos: ComboScoreSummary[];
  height?: number;
}> = ({ combos, height = 210 }) => {
  if (combos.length === 0) {
    return (
      <div
        style={{
          padding: '24px 16px',
          textAlign: 'center',
          fontSize: 12,
          color: '#78716c',
          background: '#fafaf9',
          border: '1px dashed #d6d3d1',
          borderRadius: 12,
        }}
      >
        Chưa cập nhật điểm các môn học để tính tổng điểm theo tổ hợp xét tuyển.
      </div>
    );
  }

  const visible = combos.slice(0, 8);
  const W = 560;
  const H = height;
  const padL = 38;
  const padR = 16;
  const padT = 24;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const step = plotW / Math.max(visible.length, 1);
  const barW = Math.min(46, Math.max(20, step * 0.56));
  const maxScore = 30;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {[10, 15, 20, 25, 30].map((tick) => {
        const y = padT + plotH - (tick / maxScore) * plotH;
        return (
          <g key={tick}>
            <line
              x1={padL}
              y1={y}
              x2={W - padR}
              y2={y}
              stroke="#e7e5e4"
              strokeDasharray={tick === 30 ? undefined : '3 3'}
            />
            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#78716c">
              {tick}
            </text>
          </g>
        );
      })}

      {visible.map((c, idx) => {
        const cx = padL + step * idx + step / 2;
        const barH = (Math.max(0, Math.min(maxScore, c.totalScore)) / maxScore) * plotH;
        const y = padT + plotH - barH;
        const fill = c.isDesired ? '#ea580c' : '#d97706';
        return (
          <g key={c.code}>
            <rect
              x={cx - barW / 2}
              y={y}
              width={barW}
              height={barH}
              rx={5}
              fill={fill}
              opacity={c.isDesired ? 1 : 0.72}
            />
            <text
              x={cx}
              y={y - 6}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="800"
              fill="#1c1917"
            >
              {c.totalScore.toFixed(1)}
            </text>
            <text
              x={cx}
              y={H - 20}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="700"
              fill="#1c1917"
            >
              {c.code}
            </text>
            {c.isDesired && (
              <text
                x={cx}
                y={H - 7}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="700"
                fill="#ea580c"
              >
                Quan tâm
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const MockExamTrendSvg: React.FC<{
  attempts: { label: string; score: number | null }[];
}> = ({ attempts }) => {
  const valid = attempts.filter((a): a is { label: string; score: number } => a.score !== null);
  if (valid.length === 0) {
    return (
      <div
        style={{
          padding: '16px',
          textAlign: 'center',
          fontSize: 12,
          color: '#78716c',
          background: '#fafaf9',
          border: '1px dashed #d6d3d1',
          borderRadius: 12,
        }}
      >
        Chưa cập nhật điểm thi thử tốt nghiệp THPT.
      </div>
    );
  }

  const W = 500;
  const H = 150;
  const padL = 36;
  const padR = 24;
  const padT = 22;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(30, ...valid.map((v) => v.score));

  const points = valid.map((v, idx) => {
    const x =
      valid.length === 1
        ? padL + plotW / 2
        : padL + (plotW / (valid.length - 1)) * idx;
    const y = padT + plotH - (Math.max(0, v.score) / maxVal) * plotH;
    return { ...v, x, y };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {[0, Math.round(maxVal / 2), maxVal].map((tick) => {
        const y = padT + plotH - (tick / maxVal) * plotH;
        return (
          <g key={tick}>
            <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#e7e5e4" strokeDasharray="3 3" />
            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#78716c">
              {tick}
            </text>
          </g>
        );
      })}
      {points.length > 1 && (
        <polyline
          fill="none"
          stroke="#ea580c"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
      )}
      {points.map((p) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r={5} fill="#ffffff" stroke="#ea580c" strokeWidth="2.5" />
          <text
            x={p.x}
            y={p.y - 10}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill="#1c1917"
          >
            {p.score}
          </text>
          <text
            x={p.x}
            y={H - 10}
            textAnchor="middle"
            fontSize="10"
            fontWeight="600"
            fill="#57534e"
          >
            {p.label.replace('Thi thử ', '')}
          </text>
        </g>
      ))}
    </svg>
  );
};

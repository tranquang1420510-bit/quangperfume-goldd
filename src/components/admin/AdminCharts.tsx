import React, { useState } from 'react';

export interface SeriesPoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

export const AreaTrendChart: React.FC<{
  data: SeriesPoint[];
  valueFormatter: (v: number) => string;
  accentColor?: string;
  emptyText?: string;
}> = ({ data, valueFormatter, accentColor = '#3D4A35', emptyText = 'Chưa có dữ liệu trong khoảng thời gian này.' }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-sm text-[#7B8376] border border-dashed border-[#D8CEBC] rounded-xl">
        {emptyText}
      </div>
    );
  }

  const width = 640;
  const height = 220;
  const padX = 36;
  const padY = 24;
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (idx / (data.length - 1)) * (width - padX * 2);
    const y = height - padY - (d.value / maxVal) * (height - padY * 2);
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 overflow-visible">
        <defs>
          <linearGradient id="mqChartFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((ratio) => {
          const y = height - padY - ratio * (height - padY * 2);
          return (
            <g key={ratio}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#E8E1D3"
                strokeDasharray="3 3"
              />
              <text
                x={padX - 6}
                y={y + 4}
                textAnchor="end"
                className="fill-[#7B8376] text-[10px] font-mono"
              >
                {Math.round(maxVal * ratio)}
              </text>
            </g>
          );
        })}

        {data.length > 1 && <path d={areaPath} fill="url(#mqChartFill)" />}
        {data.length > 1 && (
          <path d={linePath} fill="none" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" />
        )}

        {points.map((p, idx) => (
          <g key={p.label}>
            <circle
              cx={p.x}
              cy={p.y}
              r={hoverIdx === idx ? 5.5 : 3.5}
              fill={hoverIdx === idx ? '#C5A46D' : accentColor}
              stroke="#FAF8F3"
              strokeWidth="2"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
            />
            {(data.length <= 10 || idx % Math.ceil(data.length / 8) === 0 || idx === data.length - 1) && (
              <text
                x={p.x}
                y={height - 4}
                textAnchor="middle"
                className="fill-[#555D51] text-[10px] font-mono"
              >
                {p.label}
              </text>
            )}
          </g>
        ))}
      </svg>

      {hoverIdx !== null && points[hoverIdx] && (
        <div className="mt-2 px-3 py-1.5 bg-[#242C1F] text-[#FAF8F3] text-xs rounded-lg inline-flex items-center gap-3 tabular-nums">
          <span className="text-[#D2B47E]">{points[hoverIdx].label}</span>
          <span className="font-semibold">{valueFormatter(points[hoverIdx].value)}</span>
        </div>
      )}
    </div>
  );
};

export const VerticalBarChart: React.FC<{
  data: SeriesPoint[];
  valueFormatter: (v: number) => string;
  barColor?: string;
  emptyText?: string;
}> = ({ data, valueFormatter, barColor = '#3D4A35', emptyText = 'Chưa có dữ liệu.' }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-sm text-[#7B8376] border border-dashed border-[#D8CEBC] rounded-xl">
        {emptyText}
      </div>
    );
  }

  const maxVal = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="space-y-3">
      <div className="h-52 flex items-end gap-2 sm:gap-3 pt-6 pb-2 border-b border-[#E8E1D3]">
        {data.map((item, idx) => {
          const pct = Math.max(4, Math.round((item.value / maxVal) * 100));
          return (
            <div
              key={item.label}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
            >
              <span className="text-[10px] font-mono text-[#555D51] mb-1 opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                {valueFormatter(item.value)}
              </span>
              <div
                style={{ height: `${pct}%`, backgroundColor: hoverIdx === idx ? '#C5A46D' : barColor }}
                className="w-full max-w-[44px] rounded-t-md transition-colors"
              />
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        {data.map((item) => (
          <div key={item.label} className="flex-1 text-center text-[11px] font-mono text-[#555D51] truncate">
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
};

export const HorizontalBreakdown: React.FC<{
  rows: Array<{ label: string; value: number; displayValue?: string; subLabel?: string }>;
  emptyText?: string;
}> = ({ rows, emptyText = 'Chưa có dữ liệu.' }) => {
  if (rows.length === 0) {
    return <p className="text-sm text-[#7B8376] py-6 text-center">{emptyText}</p>;
  }
  const maxVal = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="space-y-3.5">
      {rows.map((row) => {
        const pct = Math.round((row.value / maxVal) * 100);
        return (
          <div key={row.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#1F241D] truncate pr-3">{row.label}</span>
              <span className="font-mono text-[#555D51] tabular-nums shrink-0">
                {row.displayValue || row.value}
                {row.subLabel ? ` · ${row.subLabel}` : ''}
              </span>
            </div>
            <div className="h-2 bg-[#E8E1D3] rounded-full overflow-hidden">
              <div
                style={{ width: `${pct}%` }}
                className="h-full bg-[#3D4A35] rounded-full transition-all duration-300"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

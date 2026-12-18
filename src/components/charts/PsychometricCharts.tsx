"use client";

import React from "react";

export interface RadarDimension {
  key: string;
  label: string;
  value: number; // 0..100
}

export function PsychometricRadarChart({
  dimensions,
  size = 300,
}: {
  dimensions: RadarDimension[];
  size?: number;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.31;
  const levels = [25, 50, 75, 100];
  const count = dimensions.length;

  const angleFor = (index: number) =>
    (Math.PI * 2 * index) / count - Math.PI / 2;

  const pointAt = (index: number, pct: number) => {
    const r = (Math.max(0, Math.min(100, pct)) / 100) * radius;
    const angle = angleFor(index);
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const dataPoints = dimensions
    .map((d, i) => {
      const p = pointAt(i, d.value);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="max-w-full overflow-visible"
        role="img"
        aria-label="مخطط رادار للأبعاد النفسية الستة"
      >
        {levels.map((lvl) => {
          const pts = dimensions
            .map((_, i) => {
              const p = pointAt(i, lvl);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(" ");
          return (
            <polygon
              key={lvl}
              points={pts}
              fill={lvl === 100 ? "rgba(245, 245, 244, 0.55)" : "none"}
              stroke="#d6d3d1"
              strokeWidth={lvl === 100 ? 1.25 : 0.85}
              strokeDasharray={lvl === 100 ? undefined : "3 3"}
            />
          );
        })}

        {dimensions.map((_, i) => {
          const outer = pointAt(i, 100);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="#d6d3d1"
              strokeWidth={0.9}
            />
          );
        })}

        <polygon
          points={dataPoints}
          fill="rgba(15, 118, 110, 0.22)"
          stroke="#0f766e"
          strokeWidth={2.25}
          strokeLinejoin="round"
        />

        {dimensions.map((d, i) => {
          const p = pointAt(i, d.value);
          const labelPos = pointAt(i, 124);
          return (
            <g key={d.key}>
              <circle
                cx={p.x}
                cy={p.y}
                r={4.2}
                fill="#0f766e"
                stroke="#ffffff"
                strokeWidth={1.5}
              />
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-stone-700 text-[10.5px] font-medium"
              >
                {d.label}
              </text>
              <text
                x={labelPos.x}
                y={labelPos.y + 13}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-teal-800 text-[10px] font-bold"
              >
                {Math.round(d.value)}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function DualBalanceChart({
  leftLabel,
  leftValue,
  rightLabel,
  rightValue,
  leftColor = "bg-teal-600",
  rightColor = "bg-amber-500",
}: {
  leftLabel: string;
  leftValue: number;
  rightLabel: string;
  rightValue: number;
  leftColor?: string;
  rightColor?: string;
}) {
  const sum = leftValue + rightValue;
  const leftShare = sum > 0 ? Math.round((leftValue / sum) * 100) : 50;
  const rightShare = 100 - leftShare;

  return (
    <div className="space-y-2.5 rounded-xl border border-stone-200/80 bg-stone-50/60 p-4">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
        <div className="flex items-center gap-1.5 text-stone-800">
          <span className={`h-2.5 w-2.5 rounded-full ${leftColor}`} />
          <span>{leftLabel}</span>
          <span className="font-mono text-teal-800">({leftValue.toFixed(1)}%)</span>
        </div>
        <div className="flex items-center gap-1.5 text-stone-800">
          <span className="font-mono text-amber-700">({rightValue.toFixed(1)}%)</span>
          <span>{rightLabel}</span>
          <span className={`h-2.5 w-2.5 rounded-full ${rightColor}`} />
        </div>
      </div>

      <div className="flex h-3 w-full overflow-hidden rounded-full bg-stone-200">
        <div
          className={`${leftColor} transition-all duration-500`}
          style={{ width: `${leftShare}%` }}
        />
        <div
          className={`${rightColor} transition-all duration-500`}
          style={{ width: `${rightShare}%` }}
        />
      </div>

      <div className="flex justify-between text-[11px] text-stone-500">
        <span>الوزن النسبي: {leftShare}%</span>
        <span>الوزن النسبي: {rightShare}%</span>
      </div>
    </div>
  );
}

export function HorizontalMetricChart({
  items,
  unit = "",
  barColor = "bg-teal-600",
}: {
  items: Array<{
    key: string;
    label: string;
    sublabel?: string;
    value: number;
    secondaryText?: string;
  }>;
  unit?: string;
  barColor?: string;
}) {
  const maxVal = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const widthPct = Math.max(4, Math.round((item.value / maxVal) * 100));
        return (
          <div key={item.key} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <div>
                <span className="font-semibold text-stone-800">{item.label}</span>
                {item.sublabel && (
                  <span className="mr-2 text-[11px] text-stone-500">{item.sublabel}</span>
                )}
              </div>
              <div className="flex items-center gap-2 font-mono text-stone-700">
                {item.secondaryText && (
                  <span className="text-[11px] text-stone-500">{item.secondaryText}</span>
                )}
                <span className="font-semibold text-stone-900">
                  {item.value}
                  {unit}
                </span>
              </div>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
              <div
                className={`h-full rounded-full ${barColor} transition-all duration-500`}
                style={{ width: `${widthPct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

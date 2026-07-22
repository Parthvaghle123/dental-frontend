"use client";

import React, { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatFinanceCurrency, formatShortDate } from "@/lib/finance-utils";

const SERIES = [
  { key: "Income", label: "Income", stroke: "#10B981", fill: "url(#plIncomeFill)" },
  { key: "Expenses", label: "Expenses", stroke: "#EF4444", fill: "url(#plExpenseFill)" },
  { key: "Net Profit", label: "Net Profit", stroke: "#3B82F6", fill: "url(#plNetFill)" },
];

function buildNiceTicks(maxValue) {
  if (!maxValue || maxValue <= 0) {
    return { domain: [0, 10000], ticks: [0, 2000, 4000, 6000, 8000, 10000] };
  }

  const rawStep = maxValue / 5;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;

  let niceStep;
  if (normalized <= 1) niceStep = magnitude;
  else if (normalized <= 2) niceStep = 2 * magnitude;
  else if (normalized <= 5) niceStep = 5 * magnitude;
  else niceStep = 10 * magnitude;

  const niceMax = Math.ceil(maxValue / niceStep) * niceStep;
  const ticks = [];
  for (let v = 0; v <= niceMax; v += niceStep) {
    ticks.push(v);
  }

  return { domain: [0, niceMax], ticks };
}

function PLTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xl px-4 py-3 text-xs min-w-[160px]">
      <p className="font-bold text-slate-800 mb-2.5 pb-2 border-b border-slate-100">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-6 mb-1.5 last:mb-0">
          <span className="flex items-center gap-2 text-slate-500">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: entry.color || entry.stroke }}
            />
            {entry.name}
          </span>
          <span className="font-bold text-slate-900 tabular-nums">
            {formatFinanceCurrency(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

function CustomDot({ cx, cy, stroke }) {
  if (cx == null || cy == null) return null;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={4}
      fill="#fff"
      stroke={stroke}
      strokeWidth={2}
    />
  );
}

export default function ProfitLossChart({ trend = [] }) {
  const chartData = useMemo(
    () =>
      trend.map((d, index) => {
        const raw = d.date || d.month || d.label || d.name || d.period || `Point ${index + 1}`;
        let formatted = formatShortDate(raw);
        if (!formatted || formatted === "") {
          formatted = raw;
        }
        return {
          date: formatted,
          rawDate: raw,
          Income: d.income ?? 0,
          Expenses: d.expenses ?? 0,
          "Net Profit": d.net_profit ?? 0,
        };
      }),
    [trend]
  );

  const { domain, ticks } = useMemo(() => {
    const maxVal = chartData.reduce(
      (max, d) => Math.max(max, d.Income, d.Expenses, d["Net Profit"]),
      0
    );
    return buildNiceTicks(maxVal);
  }, [chartData]);

  const xInterval = useMemo(() => {
    if (chartData.length <= 7) return 0;
    return Math.max(1, Math.floor(chartData.length / 7));
  }, [chartData.length]);

  const hasData = chartData.length > 0;
  const hasValues = chartData.some(
    (d) => d.Income > 0 || d.Expenses > 0 || d["Net Profit"] !== 0
  );

  if (!hasData) {
    return (
      <div className="flex items-center justify-center h-[320px] text-slate-400 text-sm">
        No trend data for this period
      </div>
    );
  }

  return (
    <div>
      {/* Legend — top of chart, matching design */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4">
        {SERIES.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: s.stroke }}
            />
            {s.label}
          </span>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart
          data={chartData}
          margin={{ top: 12, right: 16, left: 4, bottom: 4 }}
        >
          <defs>
            <linearGradient id="plIncomeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="plExpenseFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EF4444" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#EF4444" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="plNetFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="4 4"
            stroke="#E2E8F0"
            vertical={false}
          />

          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            interval={xInterval}
            tick={{ fontSize: 11, fill: "#94A3B8", fontWeight: 500 }}
            dy={8}
            minTickGap={32}
          />

          <YAxis
            domain={domain}
            ticks={ticks}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#94A3B8", fontWeight: 500 }}
            tickFormatter={(v) =>
              v >= 1000 ? `₹${(v / 1000).toFixed(0)}K` : `₹${v}`
            }
            width={52}
          />

          <Tooltip
            content={<PLTooltip />}
            cursor={{ stroke: "#CBD5E1", strokeWidth: 1, strokeDasharray: "4 4" }}
          />

          {SERIES.map((s) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.stroke}
              fill={s.fill}
              strokeWidth={2.5}
              dot={hasValues ? <CustomDot stroke={s.stroke} /> : false}
              activeDot={{ r: 6, fill: "#fff", stroke: s.stroke, strokeWidth: 2.5 }}
              connectNulls
              isAnimationActive
              animationDuration={800}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

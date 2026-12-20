
import React, { useId, useMemo, useState } from "react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import {
  ChartNoAxesCombined,
  CalendarDays,
  CalendarCheck,
  TrendingUp,
  ChartNoAxesColumn,
} from "lucide-react";

import Card from "../../components/UI/Card";

/* ---------- Configuration ---------- */

const VIEWS = [
  { id: "daily", label: "Daily" },
  { id: "monthly", label: "Monthly" },
];

const DAY_RANGES = [
  { id: 7, label: "7 days" },
  { id: 30, label: "30 days" },
];

/* ---------- Currency Helpers ---------- */

const defaultInr = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const compact = (value) => {
  const n = Number(value) || 0;
  const abs = Math.abs(n);

  if (abs >= 10000000)
    return `${+(n / 10000000).toFixed(1)}Cr`;

  if (abs >= 100000)
    return `${+(n / 100000).toFixed(1)}L`;

  if (abs >= 1000)
    return `${+(n / 1000).toFixed(1)}k`;

  return String(n);
};

/* ---------- Custom Tooltip ---------- */

function IncomeTooltip({ active, payload, label, inr }) {
  if (!active || !payload?.length) return null;

  const item = payload[0];

  return (
    <div className="min-w-[130px] rounded-xl border
    border-slate-200 bg-white p-3 shadow-lg">

      <p className="text-xs font-medium text-slate-500">
        {item.payload?.fullLabel || label}
      </p>

      <div className="mt-2 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />

        <span className="text-xs text-slate-500">
          Income
        </span>
      </div>

      <p className="mt-1 text-lg font-extrabold
      tabular-nums text-emerald-700">
        {inr(item.value)}
      </p>
    </div>
  );
}

/* ---------- Segmented Button ---------- */

function SegmentButton({
  active,
  onClick,
  children,
  small = false,
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`
        flex-1 whitespace-nowrap rounded-lg
        font-semibold transition-all duration-200
        focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-emerald-500

        ${
          small
            ? "min-h-9 px-2.5 text-[11px]"
            : "min-h-10 px-4 text-xs sm:text-sm"
        }

        ${
          active
            ? "bg-white text-emerald-700 shadow-sm"
            : "text-slate-500 hover:text-slate-800"
        }
      `}
    >
      {children}
    </button>
  );
}

/* ---------- Main Component ---------- */

export default function MonthlyChart({
  data = [],
  dailyData = [],
  inr = defaultInr,
  loading = false,
}) {
  const [view, setView] = useState("daily");
  const [range, setRange] = useState(30);

  const gradientId = `income-${useId().replace(/:/g, "")}`;

  const isDaily = view === "daily";

  /* ---------- Chart Data ---------- */

  const chartData = useMemo(() => {
    const selected = isDaily
      ? dailyData.slice(-range)
      : data.slice(-6);

    return selected.map((item) => ({
      ...item,
      income: Number.isFinite(Number(item.income))
        ? Number(item.income)
        : 0,
    }));
  }, [isDaily, dailyData, data, range]);

  /* ---------- Calculations ---------- */

  const total = useMemo(
    () => chartData.reduce(
      (sum, item) => sum + item.income,
      0
    ),
    [chartData]
  );

  const activePeriods = useMemo(
    () => chartData.filter((item) => item.income > 0).length,
    [chartData]
  );

  const average = chartData.length
    ? total / chartData.length
    : 0;

  const periodLabel = isDaily
    ? `Last ${range} days`
    : "Last 6 months";

  const hasData = chartData.length > 0;

  if (loading) {
    return <MonthlyChartSkeleton />;
  }

  return (
    <Card className="min-w-0 p-3 sm:p-5 xl:col-span-2">

      {/* Header */}
      <div className="flex items-center gap-3">

        <div className="flex h-11 w-11 shrink-0
        items-center justify-center rounded-xl
        bg-emerald-50 text-emerald-600">

          <ChartNoAxesCombined size={22} />
        </div>

        <div className="min-w-0 flex-1">

          <h3 className="text-base font-bold text-slate-900">
            Income Overview
          </h3>

          <p className="mt-0.5 text-xs text-slate-400">
            Track your work earnings
          </p>
        </div>

        {/* Desktop View Switch */}
        <div className="hidden rounded-xl bg-slate-100
        p-1 sm:flex">

          {VIEWS.map((item) => (
            <SegmentButton
              key={item.id}
              active={view === item.id}
              onClick={() => setView(item.id)}
            >
              {item.label}
            </SegmentButton>
          ))}
        </div>
      </div>

      {/* Mobile View Switch */}
      <div className="mt-4 flex rounded-xl
      bg-slate-100 p-1 sm:hidden">

        {VIEWS.map((item) => (
          <SegmentButton
            key={item.id}
            active={view === item.id}
            onClick={() => setView(item.id)}
          >
            {item.label}
          </SegmentButton>
        ))}
      </div>

      {/* Total Income Summary */}
      <div className="mt-4 flex flex-wrap items-center
      justify-between gap-3 rounded-2xl border
      border-emerald-100 bg-emerald-50 p-4 sm:p-5">

        <div className="min-w-0">

          <p className="text-xs font-semibold
          text-emerald-700">
            Total income
          </p>

          <p className="mt-1 break-words text-3xl
          font-extrabold tracking-tight tabular-nums
          text-emerald-950 sm:text-4xl">
            {inr(total)}
          </p>

          <div className="mt-2 flex items-center gap-1.5
          text-xs font-medium text-emerald-700">

            <CalendarDays size={14} />

            {periodLabel}
          </div>
        </div>

        <div className="hidden h-16 w-16 items-center
        justify-center rounded-2xl bg-emerald-100
        text-emerald-600 sm:flex">

          <TrendingUp size={32} strokeWidth={1.8} />
        </div>
      </div>

      {/* Chart Controls */}
      <div className="mb-3 mt-5 flex flex-wrap
      items-center justify-between gap-2">

        <div>
          <h4 className="text-sm font-bold text-slate-800">
            Income trend
          </h4>

          <p className="mt-0.5 text-[11px] text-slate-400">
            {isDaily ? "Daily performance" : "Monthly performance"}
          </p>
        </div>

        {isDaily && (
          <div className="flex shrink-0 rounded-xl
          bg-slate-100 p-1">

            {DAY_RANGES.map((item) => (
              <SegmentButton
                key={item.id}
                small
                active={range === item.id}
                onClick={() => setRange(item.id)}
              >
                {item.label}
              </SegmentButton>
            ))}
          </div>
        )}
      </div>

      {/* Responsive Chart */}
      {hasData ? (
        <div className="h-[210px] w-full min-w-0
        sm:h-[270px] lg:h-[300px]">

          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={0}
          >
            <AreaChart
              data={chartData}
              margin={{
                top: 12,
                right: 8,
                left: -10,
                bottom: 0,
              }}
            >

              {/* Gradient */}
              <defs>
                <linearGradient
                  id={gradientId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#10b981"
                    stopOpacity={0.28}
                  />

                  <stop
                    offset="100%"
                    stopColor="#10b981"
                    stopOpacity={0.01}
                  />
                </linearGradient>
              </defs>

              {/* Grid */}
              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#e2e8f0"
              />

              {/* X Axis */}
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tickMargin={12}
                minTickGap={isDaily && range > 7 ? 24 : 12}
                interval="preserveStartEnd"
                tick={{
                  fontSize: 10,
                  fill: "#94a3b8",
                }}
              />

              {/* Y Axis */}
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={compact}
                tickCount={5}
                width={44}
                tick={{
                  fontSize: 10,
                  fill: "#94a3b8",
                }}
              />

              {/* Tooltip */}
              <Tooltip
                content={<IncomeTooltip inr={inr} />}
                cursor={{
                  stroke: "#10b981",
                  strokeWidth: 1,
                  strokeDasharray: "4 4",
                }}
              />

              {/* Income Area */}
              <Area
                type="monotone"
                dataKey="income"
                stroke="#059669"
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
                animationDuration={700}
                dot={chartData.length === 1}
                activeDot={{
                  r: 5,
                  fill: "#059669",
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
              />

            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (

        /* Empty State */
        <div className="flex h-[210px] flex-col
        items-center justify-center rounded-2xl border
        border-dashed border-slate-200 text-center
        sm:h-[270px] lg:h-[300px]">

          <div className="flex h-14 w-14 items-center
          justify-center rounded-2xl bg-emerald-50
          text-emerald-600">

            <ChartNoAxesColumn size={27} />
          </div>

          <p className="mt-3 text-sm font-bold text-slate-800">
            No income data
          </p>

          <p className="mt-1 px-4 text-xs text-slate-400">
            Income records will appear here.
          </p>
        </div>
      )}

      {/* Bottom Statistics */}
      <div className="mt-4 grid grid-cols-2 gap-2.5
      border-t border-slate-100 pt-4 sm:gap-3">

        {/* Active Periods */}
        <div className="min-w-0 rounded-xl
        border border-slate-100 bg-slate-50 p-3 sm:p-4">

          <div className="flex items-center gap-1.5">

            <CalendarCheck
              size={16}
              className="shrink-0 text-emerald-600"
            />

            <p className="text-[11px] font-medium
            text-slate-500 sm:text-xs">
              {isDaily ? "Active days" : "Active months"}
            </p>
          </div>

          <p className="mt-2 text-xl font-extrabold
          tabular-nums text-slate-900 sm:text-2xl">

            {activePeriods}

            <span className="ml-1 text-xs
            font-medium text-slate-400">
              / {chartData.length}
            </span>
          </p>
        </div>

        {/* Average Income */}
        <div className="min-w-0 rounded-xl
        border border-slate-100 bg-slate-50 p-3 sm:p-4">

          <div className="flex items-center gap-1.5">

            <TrendingUp
              size={16}
              className="shrink-0 text-emerald-600"
            />

            <p className="text-[11px] font-medium
            text-slate-500 sm:text-xs">
              Average income
            </p>
          </div>

          <p className="mt-2 break-words text-lg
          font-extrabold tabular-nums text-slate-900
          sm:text-2xl">
            {inr(Math.round(average))}
          </p>

          <p className="mt-0.5 text-[10px] text-slate-400">
            {isDaily ? "Per day" : "Per month"}
          </p>
        </div>
      </div>
    </Card>
  );
}

/* ---------- Loading Skeleton ---------- */

export function MonthlyChartSkeleton() {
  return (
    <Card className="min-w-0 p-3 sm:p-5 xl:col-span-2">

      <div
        role="status"
        aria-busy="true"
        aria-label="Loading income chart"
        className="animate-pulse motion-reduce:animate-none"
      >

        {/* Header */}
        <div className="flex items-center gap-3">

          <div className="h-11 w-11 shrink-0
          rounded-xl bg-emerald-100" />

          <div className="min-w-0 flex-1 space-y-2">

            <div className="h-4 w-32 max-w-full
            rounded bg-slate-200" />

            <div className="h-2.5 w-40 max-w-full
            rounded bg-slate-100" />
          </div>

          <div className="hidden h-12 w-40
          rounded-xl bg-slate-100 sm:block" />
        </div>

        {/* Mobile Tabs */}
        <div className="mt-4 flex h-12 gap-1
        rounded-xl bg-slate-100 p-1 sm:hidden">

          <div className="flex-1 rounded-lg bg-white" />
          <div className="flex-1 rounded-lg bg-slate-200" />
        </div>

        {/* Income Summary */}
        <div className="mt-4 rounded-2xl border
        border-emerald-100 bg-emerald-50 p-4 sm:p-5">

          <div className="h-3 w-24 rounded bg-emerald-100" />

          <div className="mt-3 h-9 w-40 max-w-full
          rounded-lg bg-emerald-200" />

          <div className="mt-3 h-3 w-28 rounded bg-emerald-100" />
        </div>

        {/* Chart Header */}
        <div className="mb-3 mt-5 flex items-center
        justify-between gap-2">

          <div className="space-y-2">
            <div className="h-3.5 w-24 rounded bg-slate-200" />
            <div className="h-2.5 w-28 rounded bg-slate-100" />
          </div>

          <div className="h-11 w-28 rounded-xl bg-slate-100" />
        </div>

        {/* Chart Skeleton */}
        <div className="relative h-[210px] w-full
        overflow-hidden sm:h-[270px] lg:h-[300px]">

          <div className="absolute inset-y-3 left-0
          flex flex-col justify-between pb-5">

            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="h-2 w-6 rounded bg-slate-200"
              />
            ))}
          </div>

          <div className="absolute bottom-6 left-9
          right-2 top-3 flex flex-col justify-between">

            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="w-full border-t
                border-dashed border-slate-200"
              />
            ))}
          </div>

          <svg
            viewBox="0 0 300 180"
            preserveAspectRatio="none"
            className="absolute bottom-6 left-9
            h-[85%] w-[calc(100%-44px)]"
            aria-hidden="true"
          >
            <path
              d="M0 145 Q15 140 30 115 T60 130
              T90 75 T120 105 T150 65 T180 95
              T210 40 T240 70 T270 30 T300 45
              L300 180 L0 180 Z"
              fill="#ecfdf5"
            />

            <path
              d="M0 145 Q15 140 30 115 T60 130
              T90 75 T120 105 T150 65 T180 95
              T210 40 T240 70 T270 30 T300 45"
              fill="none"
              stroke="#a7f3d0"
              strokeWidth="2"
            />
          </svg>

          <div className="absolute bottom-1 left-9
          right-2 flex justify-between">

            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="h-2 w-7 rounded bg-slate-200"
              />
            ))}
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="mt-4 grid grid-cols-2 gap-2.5
        border-t border-slate-100 pt-4 sm:gap-3">

          {Array.from({ length: 2 }, (_, index) => (
            <div
              key={index}
              className="rounded-xl border border-slate-100
              bg-slate-50 p-3 sm:p-4"
            >

              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded bg-emerald-100" />

                <div className="h-2.5 w-20 max-w-full
                rounded bg-slate-200" />
              </div>

              <div className="mt-3 h-6 w-20 max-w-full
              rounded bg-slate-200" />

              <div className="mt-2 h-2 w-12 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

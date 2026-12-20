
import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import {
  Wallet,
  Fuel,
  Wrench,
  Users,
  Receipt,
  TrendingUp,
  CircleDollarSign,
  Truck,
} from "lucide-react";

import Card from "../../components/UI/Card";

const COLORS = [
  "#059669",
  "#f59e0b",
  "#3b82f6",
  "#8b5cf6",
  "#ef4444",
  "#14b8a6",
];

/* ---------- Category Icon ---------- */

const getCategoryIcon = (name = "") => {
  const category = String(name).toLowerCase();

  if (/diesel|fuel|petrol/.test(category)) return Fuel;

  if (/repair|maintenance|service/.test(category))
    return Wrench;

  if (/salary|driver|labour|labor/.test(category))
    return Users;

  if (/transport|tractor/.test(category)) return Truck;

  return Receipt;
};

/* ---------- Currency Formatter ---------- */

const defaultInr = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

/* ---------- Custom Tooltip ---------- */

function ExpenseTooltip({ active, payload, inr, total }) {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;

  const percentage =
    total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;

  return (
    <div className="rounded-xl border border-slate-200
    bg-white p-3 shadow-lg">

      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />

        <p className="text-xs font-semibold text-slate-600">
          {item.name}
        </p>
      </div>

      <p className="mt-1.5 text-lg font-extrabold text-slate-900">
        {inr(item.value)}
      </p>

      <p className="text-xs text-slate-400">
        {percentage}% of total expenses
      </p>
    </div>
  );
}

/* ---------- Main Component ---------- */

export default function ExpensePie({
  data = [],
  inr = defaultInr,
  loading = false,
}) {

  const expenses = useMemo(() => {
    return data
      .map((item, index) => ({
        ...item,
        name: item.name || "Other",
        value: Number(item.value) || 0,
        color: item.color || COLORS[index % COLORS.length],
      }))
      .filter(
        (item) => Number.isFinite(item.value) && item.value > 0
      )
      .sort((a, b) => b.value - a.value);
  }, [data]);

  const totalExpense = expenses.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const highestExpense = expenses[0];

  const getPercentage = (value) =>
    totalExpense > 0 ? (value / totalExpense) * 100 : 0;

  if (loading) {
    return <ExpensePieSkeleton />;
  }

  return (
    <Card className="min-w-0 p-3 sm:p-5">

      {/* Header */}
      <div className="flex items-center gap-2.5">

        <div className="flex h-11 w-11 shrink-0 items-center
        justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Wallet size={21} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-slate-900 sm:text-base">
            Expense Breakdown
          </h3>

          <p className="mt-0.5 text-[11px] text-slate-400 sm:text-xs">
            Monthly spending overview
          </p>
        </div>

        <span className="shrink-0 rounded-lg bg-slate-100
        px-2 py-1.5 text-[10px] font-semibold text-slate-500 sm:text-xs">
          This month
        </span>
      </div>

      {expenses.length > 0 ? (
        <>

          {/* Donut Chart */}
          <div className="relative mx-auto mt-3 h-[230px]
          w-full max-w-[320px] sm:h-[260px]">

            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenses}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="70%"
                  outerRadius="90%"
                  paddingAngle={expenses.length > 1 ? 3 : 0}
                  cornerRadius={5}
                  stroke="none"
                  startAngle={90}
                  endAngle={-270}
                  animationDuration={700}
                >
                  {expenses.map((entry, index) => (
                    <Cell
                      key={`${entry.name}-${index}`}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip
                  content={
                    <ExpenseTooltip
                      inr={inr}
                      total={totalExpense}
                    />
                  }
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Chart Center */}
            <div className="pointer-events-none absolute inset-0
            flex flex-col items-center justify-center px-16 text-center">

              <p className="text-[10px] font-semibold uppercase
              tracking-wider text-slate-400">
                Total Expenses
              </p>

              <p className="mt-1 max-w-full break-all text-xl
              font-extrabold tracking-tight tabular-nums
              text-slate-900 sm:text-2xl">
                {inr(totalExpense)}
              </p>

              <p className="mt-1 text-[11px] text-slate-400">
                {expenses.length} categories
              </p>
            </div>
          </div>

          {/* Category Header */}
          <div className="flex items-center justify-between
          border-t border-slate-100 pb-3 pt-4">

            <span className="text-[10px] font-bold uppercase
            tracking-wider text-slate-400">
              Category
            </span>

            <span className="text-[10px] font-bold uppercase
            tracking-wider text-slate-400">
              Amount
            </span>
          </div>

          {/* Category List */}
          <div className="space-y-4">
            {expenses.map((expense, index) => {
              const Icon = getCategoryIcon(expense.name);

              const percentage = getPercentage(expense.value);

              return (
                <div
                  key={`${expense.name}-${index}`}
                  className="flex items-center gap-3"
                >

                  {/* Category Icon */}
                  <div
                    className="flex h-10 w-10 shrink-0
                    items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `${expense.color}18`,
                      color: expense.color,
                    }}
                  >
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">

                    {/* Name and Amount */}
                    <div className="flex items-start
                    justify-between gap-2">

                      <p className="min-w-0 break-words text-xs
                      font-semibold text-slate-700 sm:text-sm">
                        {expense.name}
                      </p>

                      <p className="shrink-0 text-xs font-bold
                      tabular-nums text-slate-900 sm:text-sm">
                        {inr(expense.value)}
                      </p>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-2 flex items-center gap-2">

                      <div className="h-1.5 flex-1 overflow-hidden
                      rounded-full bg-slate-100">

                        <div
                          className="h-full rounded-full
                          transition-all duration-700"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: expense.color,
                          }}
                        />
                      </div>

                      <span className="w-10 shrink-0 text-right
                      text-[10px] font-medium tabular-nums
                      text-slate-500">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Highest Expense */}
          {highestExpense && (
            <div className="mt-5 flex items-center gap-3
            rounded-xl border border-slate-100 bg-slate-50 p-3">

              <div className="flex h-9 w-9 shrink-0 items-center
              justify-center rounded-xl bg-white text-emerald-600">
                <TrendingUp size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-slate-500">
                  Highest expense
                </p>

                <p className="mt-0.5 break-words text-sm
                font-bold text-slate-800">
                  {highestExpense.name}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-lg font-extrabold
                tabular-nums text-emerald-700">
                  {getPercentage(highestExpense.value).toFixed(1)}%
                </p>

                <p className="text-[10px] text-slate-400">
                  of total
                </p>
              </div>
            </div>
          )}
        </>
      ) : (

        /* Empty State */
        <div className="mt-5 flex min-h-[240px] flex-col
        items-center justify-center rounded-2xl border
        border-dashed border-slate-200 p-5 text-center">

          <div className="flex h-16 w-16 items-center
          justify-center rounded-2xl bg-emerald-50
          text-emerald-600">
            <CircleDollarSign size={30} />
          </div>

          <h4 className="mt-4 text-sm font-bold text-slate-800">
            No expenses recorded
          </h4>

          <p className="mt-1 max-w-[220px] text-xs
          leading-relaxed text-slate-400">
            Your monthly expense breakdown will appear here
            once expenses are recorded.
          </p>
        </div>
      )}
    </Card>
  );
}

/* ---------- Loading Skeleton ---------- */

export function ExpensePieSkeleton() {
  return (
    <Card className="min-w-0 p-3 sm:p-5">
      <div
        role="status"
        aria-label="Loading expense breakdown"
        className="animate-pulse motion-reduce:animate-none"
      >

        {/* Header Skeleton */}
        <div className="flex items-center gap-2.5">
          <div className="h-11 w-11 shrink-0 rounded-xl
          bg-emerald-100" />

          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-4 w-3/4 rounded bg-slate-200" />
            <div className="h-2.5 w-2/3 rounded bg-slate-100" />
          </div>

          <div className="h-7 w-16 shrink-0 rounded-lg bg-slate-100" />
        </div>

        {/* Donut Skeleton */}
        <div className="relative mt-3 flex h-[230px]
        items-center justify-center sm:h-[260px]">

          <div className="h-[190px] w-[190px] rounded-full
          border-[23px] border-slate-100 sm:h-[210px]
          sm:w-[210px] sm:border-[25px]" />

          <div className="absolute inset-0 flex flex-col
          items-center justify-center gap-2">
            <div className="h-2.5 w-20 rounded bg-slate-100" />
            <div className="h-6 w-24 rounded bg-slate-200" />
            <div className="h-2.5 w-14 rounded bg-slate-100" />
          </div>
        </div>

        {/* Category Header */}
        <div className="flex justify-between border-t
        border-slate-100 pb-4 pt-4">
          <div className="h-2.5 w-16 rounded bg-slate-100" />
          <div className="h-2.5 w-14 rounded bg-slate-100" />
        </div>

        {/* Category Skeleton */}
        <div className="space-y-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex items-center gap-3">

              <div className="h-10 w-10 shrink-0 rounded-xl
              bg-slate-100" />

              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="flex justify-between gap-3">
                  <div className="h-3 w-24 max-w-[50%]
                  rounded bg-slate-200" />

                  <div className="h-3 w-14 rounded bg-slate-200" />
                </div>

                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 rounded-full
                  bg-slate-100" />

                  <div className="h-2.5 w-8 rounded bg-slate-100" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Highest Expense Skeleton */}
        <div className="mt-5 flex items-center gap-3 rounded-xl
        border border-slate-100 bg-slate-50 p-3">

          <div className="h-9 w-9 shrink-0 rounded-xl bg-slate-200" />

          <div className="flex-1 space-y-2">
            <div className="h-2.5 w-20 rounded bg-slate-200" />
            <div className="h-3.5 w-16 rounded bg-slate-200" />
          </div>

          <div className="h-6 w-12 rounded bg-slate-200" />
        </div>
      </div>
    </Card>
  );
}

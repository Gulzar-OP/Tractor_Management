
import React from "react";
import Card from "../../components/UI/Card";

import {
  UserPlus,
  Tractor,
  Wallet,
  ChevronRight,
  Zap,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

/* ---------- Action Configuration ---------- */

const ACTIONS = [
  {
    id: "farmer",
    label: "Add Farmer",
    description: "Register a new farmer",
    icon: UserPlus,
    path: "/farmers/addFarmer",
    iconStyle: "bg-emerald-100 text-emerald-700",
    hoverStyle: "hover:border-emerald-200 hover:bg-emerald-50",
  },
  {
    id: "work",
    label: "Start Work",
    description: "Start a new tractor activity",
    icon: Tractor,
    path: "works/start",
    iconStyle: "bg-blue-100 text-blue-700",
    hoverStyle: "hover:border-blue-200 hover:bg-blue-50",
  },
  {
    id: "payment",
    label: "Add Payment",
    description: "Record farmer payment",
    icon: Wallet,
    path: "payments",
    iconStyle: "bg-amber-100 text-amber-700",
    hoverStyle: "hover:border-amber-200 hover:bg-amber-50",
  },
];

/* ---------- Main Component ---------- */

export default function QuickActions({ loading = false }) {
  const navigate = useNavigate();

  if (loading) {
    return <QuickActionsSkeleton />;
  }

  return (
    <Card className="min-w-0 p-3 sm:p-5">

      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-2">

        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900">
            Quick Actions
          </h3>

          <p className="mt-0.5 text-xs text-slate-400">
            Manage your daily operations
          </p>
        </div>

        <div className="flex h-9 w-9 shrink-0 items-center
        justify-center rounded-xl bg-emerald-50
        text-emerald-600">
          <Zap size={18} />
        </div>
      </div>

      {/* Action Grid */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 xl:grid-cols-1">

        {ACTIONS.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.id}
              type="button"
              onClick={() => navigate(action.path)}
              className={`
                group relative flex min-w-0
                min-h-[100px] flex-col items-center
                justify-center gap-2.5 rounded-2xl
                border border-slate-200 bg-white
                px-2 py-3 text-center
                transition-all duration-200
                active:scale-[0.96]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-emerald-500

                sm:min-h-[110px]
                xl:min-h-[76px]
                xl:flex-row
                xl:justify-start
                xl:gap-3
                xl:px-3.5
                xl:text-left

                ${action.hoverStyle}
              `}
            >

              {/* Action Icon */}
              <div
                className={`
                  flex h-11 w-11 shrink-0
                  items-center justify-center
                  rounded-xl transition-transform
                  duration-200 group-hover:scale-105
                  sm:h-12 sm:w-12
                  xl:h-11 xl:w-11

                  ${action.iconStyle}
                `}
              >
                <Icon size={22} strokeWidth={2} />
              </div>

              {/* Action Content */}
              <div className="min-w-0 xl:flex-1">

                <p className="text-[11px] font-bold
                leading-tight text-slate-800
                sm:text-sm">
                  {action.label}
                </p>

                <p className="mt-1 hidden text-xs
                leading-relaxed text-slate-400 xl:block">
                  {action.description}
                </p>
              </div>

              {/* Desktop Arrow */}
              <ChevronRight
                size={17}
                className="hidden shrink-0 text-slate-300
                transition-all group-hover:translate-x-0.5
                group-hover:text-slate-600 xl:block"
              />
            </button>
          );
        })}
      </div>
    </Card>
  );
}

/* ---------- Loading Skeleton ---------- */

export function QuickActionsSkeleton() {
  return (
    <Card className="min-w-0 p-3 sm:p-5">
      <div
        role="status"
        aria-label="Loading quick actions"
        className="animate-pulse motion-reduce:animate-none"
      >

        {/* Header Skeleton */}
        <div className="mb-4 flex items-center
        justify-between gap-2">

          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-4 w-28 rounded-md bg-slate-200" />

            <div className="h-2.5 w-40 max-w-full
            rounded-md bg-slate-100" />
          </div>

          <div className="h-9 w-9 shrink-0
          rounded-xl bg-emerald-100" />
        </div>

        {/* Action Skeletons */}
        <div className="grid grid-cols-3 gap-2
        sm:gap-3 xl:grid-cols-1">

          {ACTIONS.map((action) => (
            <div
              key={action.id}
              className="flex min-w-0 min-h-[100px]
              flex-col items-center justify-center
              gap-2.5 rounded-2xl border border-slate-200
              px-2 py-3 sm:min-h-[110px]
              xl:min-h-[76px] xl:flex-row
              xl:justify-start xl:gap-3 xl:px-3.5"
            >

              {/* Icon Placeholder */}
              <div
                className={`
                  h-11 w-11 shrink-0 rounded-xl
                  sm:h-12 sm:w-12 xl:h-11 xl:w-11
                  ${action.iconStyle}
                `}
              />

              {/* Text Placeholder */}
              <div className="w-full min-w-0 space-y-2 xl:flex-1">

                <div className="mx-auto h-3 w-14 max-w-full
                rounded bg-slate-200 xl:mx-0 xl:w-24" />

                <div className="hidden h-2.5 w-36
                max-w-full rounded bg-slate-100 xl:block" />
              </div>

              {/* Desktop Arrow Placeholder */}
              <div className="hidden h-4 w-4 shrink-0
              rounded bg-slate-100 xl:block" />
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

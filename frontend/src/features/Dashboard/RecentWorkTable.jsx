
import React from "react";
import Card from "../../components/UI/Card";
import Badge from "../../components/UI/Badge";
import { useNavigate } from "react-router-dom";
import {
  ChevronRight,
  Tractor,
  MapPin,
  ClipboardList,
} from "lucide-react";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "?";

export default function RecentWorkTable({
  records = [],
  inr,
  loading = false,
}) {
  const navigate = useNavigate();
  const recentRecords = records.slice(0, 5);

  const openFarmer = (work) => {
    if (work?.farmer?._id) {
      navigate(`/farmers/${work.farmer._id}`);
    }
  };

  return (
    <Card className="min-w-0 p-3 sm:p-5 xl:col-span-2">

      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900">
            Recent Work Records
          </h3>

          <p className="mt-0.5 text-xs text-slate-400">
            Latest tractor activities
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/workRecords")}
          className="flex min-h-10 shrink-0 items-center gap-1
          rounded-xl bg-emerald-50 px-3 text-xs font-bold
          text-emerald-700 transition hover:bg-emerald-100"
        >
          View all
          <ChevronRight size={14} />
        </button>
      </div>

      {loading ? (
        <RecentWorkSkeleton />
      ) : recentRecords.length === 0 ? (

        /* Empty state */
        <div className="flex flex-col items-center justify-center
        rounded-2xl border border-dashed border-slate-200
        px-4 py-10 text-center">

          <div className="flex h-14 w-14 items-center justify-center
          rounded-2xl bg-emerald-50 text-emerald-600">
            <ClipboardList size={26} />
          </div>

          <h4 className="mt-3 text-sm font-bold text-slate-800">
            No work records
          </h4>

          <p className="mt-1 text-xs text-slate-400">
            Recent work activities will appear here.
          </p>
        </div>

      ) : (
        <>

          {/* Mobile and Tablet View */}
          <div className="space-y-2.5 lg:hidden">
            {recentRecords.map((w, index) => (
              <button
                type="button"
                key={w._id || index}
                onClick={() => openFarmer(w)}
                disabled={!w.farmer?._id}
                className="block w-full rounded-2xl border
                border-slate-200 bg-white p-3 text-left
                transition active:scale-[0.99]
                hover:border-emerald-200 hover:bg-emerald-50/20"
              >

                {/* Farmer and amount */}
                <div className="flex items-center gap-2.5">

                  {/* Avatar */}
                  <div className="flex h-11 w-11 shrink-0
                  items-center justify-center rounded-xl
                  bg-emerald-100 text-sm font-bold text-emerald-700">
                    {getInitials(w.farmer?.name)}
                  </div>

                  {/* Farmer details */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {w.farmer?.name || "Unknown Farmer"}
                    </p>

                    <div className="mt-1 flex items-center gap-1
                    text-xs text-slate-500">
                      <MapPin size={12} className="shrink-0" />

                      <span className="truncate">
                        {w.fieldName || "Unknown Field"}
                      </span>
                    </div>
                  </div>

                  {/* Amount and status */}
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-extrabold
                    tabular-nums text-slate-900">
                      {inr(w.totalAmount || 0)}
                    </p>

                    <div className="mt-1">
                      <Badge status={w.paymentStatus || "Due"} />
                    </div>
                  </div>
                </div>

                {/* Work details */}
                <div className="mt-3 flex items-center justify-between
                border-t border-slate-100 pt-2.5">

                  <div className="flex min-w-0 items-center gap-2">
                    <Tractor size={15} className="shrink-0 text-slate-400" />

                    <span className="truncate text-xs font-medium text-slate-600">
                      {w.workType || "-"}
                    </span>
                  </div>

                  <ChevronRight
                    size={16}
                    className="shrink-0 text-slate-400"
                  />
                </div>
              </button>
            ))}
          </div>

          {/* Laptop and Desktop View */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100
                text-left text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="px-3 pb-3 font-semibold">Farmer</th>
                  <th className="px-3 pb-3 font-semibold">Field</th>
                  <th className="px-3 pb-3 font-semibold">Work</th>
                  <th className="px-3 pb-3 font-semibold">Amount</th>
                  <th className="px-3 pb-3 font-semibold">Status</th>
                  <th className="px-2 pb-3">
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>

              <tbody>
                {recentRecords.map((w, index) => (
                  <tr
                    key={w._id || index}
                    className="border-b border-slate-100
                    transition last:border-0 hover:bg-slate-50"
                  >
                    <td className="px-3 py-3.5">
                      <button
                        type="button"
                        onClick={() => openFarmer(w)}
                        disabled={!w.farmer?._id}
                        className="flex items-center gap-2.5 text-left"
                      >
                        <div className="flex h-9 w-9 shrink-0
                        items-center justify-center rounded-xl
                        bg-emerald-100 text-xs font-bold text-emerald-700">
                          {getInitials(w.farmer?.name)}
                        </div>

                        <span className="font-semibold text-slate-800">
                          {w.farmer?.name || "Unknown"}
                        </span>
                      </button>
                    </td>

                    <td className="px-3 py-3.5 text-slate-600">
                      {w.fieldName || "Unknown"}
                    </td>

                    <td className="px-3 py-3.5 text-slate-500">
                      {w.workType || "-"}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5
                    font-bold tabular-nums text-slate-800">
                      {inr(w.totalAmount || 0)}
                    </td>

                    <td className="px-3 py-3.5">
                      <Badge status={w.paymentStatus || "Due"} />
                    </td>

                    <td className="px-2 py-3.5">
                      <button
                        type="button"
                        aria-label={`View ${w.farmer?.name || "farmer"}`}
                        onClick={() => openFarmer(w)}
                        disabled={!w.farmer?._id}
                        className="rounded-lg p-2 text-slate-400
                        hover:bg-emerald-50 hover:text-emerald-600"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  );
}

/* ---------------- Skeleton ---------------- */

export function RecentWorkSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading recent work records"
      className="animate-pulse motion-reduce:animate-none"
    >

      {/* Mobile Skeleton */}
      <div className="space-y-2.5 lg:hidden">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-slate-200 p-3"
          >
            <div className="flex items-center gap-2.5">

              <div className="h-11 w-11 shrink-0 rounded-xl bg-emerald-100" />

              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3.5 w-3/4 rounded bg-slate-200" />
                <div className="h-2.5 w-1/2 rounded bg-slate-100" />
              </div>

              <div className="shrink-0 space-y-2">
                <div className="h-4 w-16 rounded bg-slate-200" />
                <div className="ml-auto h-5 w-12 rounded-full bg-slate-100" />
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between
            border-t border-slate-100 pt-2.5">
              <div className="h-3 w-24 rounded bg-slate-100" />
              <div className="h-4 w-4 rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Skeleton */}
      <div className="hidden lg:block">
        <div className="grid grid-cols-5 gap-4 border-b
        border-slate-100 px-3 pb-4">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="h-3 w-14 rounded bg-slate-200"
            />
          ))}
        </div>

        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="grid grid-cols-5 items-center gap-4
            border-b border-slate-100 px-3 py-3.5 last:border-0"
          >
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 shrink-0 rounded-xl bg-emerald-100" />
              <div className="h-3 w-full rounded bg-slate-200" />
            </div>

            <div className="h-3 w-3/4 rounded bg-slate-100" />
            <div className="h-3 w-2/3 rounded bg-slate-100" />
            <div className="h-4 w-3/4 rounded bg-slate-200" />
            <div className="h-6 w-14 rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

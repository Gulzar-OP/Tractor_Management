import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  AlertCircle,
  Users as UsersIcon,
  ClipboardCheck,
  Clock,
  Sprout,
  LogIn,
  ArrowRight,
  Wallet,
  Receipt,
  RefreshCw,
} from "lucide-react";
import { getAllFarmers } from "../../redux/slice/farmerSlice";

import MonthlyChart from "./MonthlyChart";
import ExpensePie from "./ExpensePie";
import RecentWorkTable from "./RecentWorkTable";
import QuickActions from "./QuickAction";
import { inr } from "../../data/mockData";

const API_BASE = import.meta.env?.VITE_API_BASE_URL || "http://localhost:3000";
const API = `${API_BASE}/api`;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const pad = (n) => String(n).padStart(2, "0");

// Local-time keys (toISOString() is UTC and shifts the day for IST users)
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const monthKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const isCancelled = (w) => String(w?.status || "").toUpperCase() === "CANCELLED";

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Same auth shape used in Topbar: { role, data: {...} }
  const { user, loading: authLoading } = useSelector((state) => state.auth);
  const isLoggedIn = Boolean(user);
  const userName = user?.data?.name || user?.data?.fullName || user?.name || "";

  const [works, setWorks] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [workRes, expenseRes] = await Promise.all([
        axios.get(`${API}/work/all-works`, { withCredentials: true }),
        axios.get(`${API}/expenses/all-expenses`, { withCredentials: true }),
      ]);

      const workList = workRes.data?.works || workRes.data?.all || [];
      const expenseList = expenseRes.data?.expenses || [];

      setWorks(Array.isArray(workList) ? workList : []);
      setExpenses(Array.isArray(expenseList) ? expenseList : []);
    } catch (err) {
      console.error("Dashboard fetch failed:", err.response?.status, err.response?.data);

      setError(
        err.response?.status === 401
          ? "Session expired — please log in again."
          : "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Only hit the backend once we know there's a logged-in user,
  // otherwise it just produces guaranteed 401s.
  useEffect(() => {
    if (authLoading || !isLoggedIn) {
      setLoading(false);
      return;
    }
    dispatch(getAllFarmers());
    fetchDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, isLoggedIn]);

  /* ---------------- Derived numbers ---------------- */

  const stats = useMemo(() => {
    const valid = works.filter((w) => !isCancelled(w));
    const today = dayKey(new Date());

    const todaysWorks = valid.filter((w) => {
      if (!w.date) return false;
      const d = new Date(w.date);
      return !Number.isNaN(d.getTime()) && dayKey(d) === today;
    });

    const todaysIncome = todaysWorks.reduce((s, w) => s + (w.paidAmount || 0), 0);
    const totalDue = valid.reduce((s, w) => s + (w.dueAmount || 0), 0);
    const totalBilled = valid.reduce((s, w) => s + (w.totalAmount || 0), 0);
    const totalPaid = valid.reduce((s, w) => s + (w.paidAmount || 0), 0);
    const pendingPayments = valid.filter((w) => (w.dueAmount || 0) > 0).length;

    const totalFarmers = new Set(
      valid
        .map((w) => w.farmer?._id || w.farmer?.toString?.() || w.farmer)
        .filter(Boolean)
    ).size;

    return {
      todaysWorks: todaysWorks.length,
      todaysIncome,
      totalDue,
      totalBilled,
      totalPaid,
      pendingPayments,
      totalFarmers,
    };
  }, [works]);

  // Chronologically sorted, keyed by yyyy-mm so ordering is always correct
  const monthlyIncomeData = useMemo(() => {
    const map = {};

    works.forEach((work) => {
      if (!work.date || isCancelled(work)) return;
      const date = new Date(work.date);
      if (Number.isNaN(date.getTime())) return;

      const key = monthKey(date);
      if (!map[key]) {
        map[key] = {
          key,
          month: date.toLocaleString("en-US", { month: "short", year: "numeric" }),
          income: 0,
        };
      }
      map[key].income += work.totalAmount || 0;
    });

    return Object.values(map)
      .sort((a, b) => a.key.localeCompare(b.key))
      .map(({ month, income, key }) => ({ month, income, key }));
  }, [works]);

  // Daily income: pichhle 30 din, jis din kaam nahi hua wo 0 ke saath (chart me gap na aaye)
  const dailyIncomeData = useMemo(() => {
    const byDay = {};

    works.forEach((work) => {
      if (!work.date || isCancelled(work)) return;
      const date = new Date(work.date);
      if (Number.isNaN(date.getTime())) return;

      const key = dayKey(date);
      byDay[key] = (byDay[key] || 0) + (work.totalAmount || 0);
    });

    const result = [];
    const cursor = new Date();
    cursor.setHours(12, 0, 0, 0); // DST / midnight edge se bachne ke liye dopahar

    for (let i = 29; i >= 0; i -= 1) {
      const d = new Date(cursor);
      d.setDate(cursor.getDate() - i);
      const key = dayKey(d);

      result.push({
        key,
        month: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        fullLabel: d.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        income: byDay[key] || 0,
      });
    }

    return result;
  }, [works]);

  // The actual current month — not just "the latest month that has data"
  const currentMonthIncome = useMemo(() => {
    const key = monthKey(new Date());
    return monthlyIncomeData.find((m) => m.key === key)?.income || 0;
  }, [monthlyIncomeData]);

  const expenseBreakdown = useMemo(() => {
    const map = {};

    expenses.forEach((expense) => {
      const type = expense.type || "Other";
      map[type] = (map[type] || 0) + (expense.amount || 0);
    });

    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const collectedPercent =
    stats.totalBilled > 0
      ? Math.min(100, Math.round((stats.totalPaid / stats.totalBilled) * 100))
      : 0;

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  /* ---------------- States ---------------- */

  if (authLoading || (isLoggedIn && loading)) {
    return <DashboardSkeleton />;
  }

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-[2rem] bg-white p-8 text-center shadow-xl shadow-stone-900/5 ring-1 ring-stone-900/5">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 to-emerald-500 shadow-lg shadow-emerald-600/30">
            <Sprout size={28} className="text-white" />
          </div>

          <h1 className="text-xl font-extrabold text-stone-900">
            Log in to see your dashboard
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-500">
            Income, dues, and today&apos;s work all live here — sign in to pick up
            where you left off.
          </p>

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            <LogIn size={16} />
            Log in
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4">
        <div className="w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-lg ring-1 ring-stone-900/5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <AlertCircle size={26} />
          </div>
          <p className="mt-4 font-bold text-stone-800">{error}</p>
          <button
            onClick={fetchDashboard}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-700"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  /* ---------------- Main ---------------- */
  return (
    <main className="mx-auto w-full min-w-0 max-w-7xl space-y-4 sm:space-y-6">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-stone-500 sm:text-sm">{todayLabel}</p>
          <h1 className="mt-1 break-words text-xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {getGreeting()}{userName ? `, ${userName.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-xs text-stone-500 sm:text-sm">Your tractor business overview</p>
        </div>
        <button type="button" onClick={fetchDashboard} aria-label="Refresh dashboard" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 ring-1 ring-stone-200 hover:bg-emerald-50">
          <RefreshCw size={18} />
        </button>
      </header>
      <div className="grid min-w-0 gap-3 lg:grid-cols-3 lg:gap-5">
        <section className="relative min-w-0 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950 to-emerald-800 p-4 text-white sm:p-6 lg:col-span-2">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[32px] border-white/5" />
          <div className="relative">
            <p className="flex items-center gap-2 text-sm font-medium text-emerald-100"><Wallet size={16} /> Today's income</p>
            <p className="mt-2 break-words text-3xl font-bold tracking-tight tabular-nums sm:text-5xl">{inr(stats.todaysIncome)}</p>
            <p className="mt-1 text-xs text-emerald-100/80">From {stats.todaysWorks} works today</p>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/15 pt-4">
              <div className="min-w-0"><p className="text-xs text-emerald-100/80">This month billed</p><p className="mt-1 break-words text-lg font-bold tabular-nums sm:text-2xl">{inr(currentMonthIncome)}</p></div>
              <div className="min-w-0 border-l border-white/15 pl-3"><p className="text-xs text-emerald-100/80">Total collected</p><p className="mt-1 break-words text-lg font-bold tabular-nums sm:text-2xl">{inr(stats.totalPaid)}</p></div>
            </div>
          </div>
        </section>
        <section className="min-w-0 rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:p-6">
          <div className="flex items-center justify-between gap-2"><p className="flex items-center gap-1.5 text-sm font-semibold text-rose-600"><AlertCircle size={16}/> Outstanding dues</p><span className="text-xs text-stone-500">{stats.pendingPayments} pending</span></div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="min-w-0 break-words text-2xl font-bold tabular-nums text-stone-900 sm:text-3xl">{inr(stats.totalDue)}</p><button type="button" onClick={() => navigate("/payments")} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800">Collect <ArrowRight size={15}/></button></div>
          <div className="mt-4 flex justify-between text-xs text-stone-500"><span>Payment collection</span><span className="font-bold text-emerald-700">{collectedPercent}%</span></div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-100"><div className="h-full rounded-full bg-emerald-500" style={{width: `${collectedPercent}%`}} /></div>
          <p className="mt-2 text-xs text-stone-500">{inr(stats.totalPaid)} of {inr(stats.totalBilled)} billed</p>
        </section>
      </div>
      <section className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4" aria-label="Business statistics">
        <KpiTile icon={UsersIcon} label="Farmers served" value={stats.totalFarmers} tone="emerald" onClick={() => navigate("/farmers")} />
        <KpiTile icon={ClipboardCheck} label="Today's works" value={stats.todaysWorks} tone="sky" />
        <KpiTile icon={Receipt} label="Total billed" value={inr(stats.totalBilled)} tone="violet" />
        <KpiTile icon={Clock} label="Pending payments" value={stats.pendingPayments} tone="amber" onClick={() => navigate("/payments")} />
      </section>
      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-3 xl:gap-6">
        <div className="min-w-0 xl:order-2"><QuickActions /></div>
        <div className="min-w-0 overflow-x-auto xl:order-1 xl:col-span-2"><RecentWorkTable records={works} inr={inr} /></div>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-3 xl:gap-6">
        <div className="min-w-0 overflow-x-auto xl:col-span-2"><MonthlyChart data={monthlyIncomeData} dailyData={dailyIncomeData} inr={inr} /></div>
        <div className="min-w-0 overflow-x-auto"><ExpensePie data={expenseBreakdown} inr={inr} /></div>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* UI components                                                       */
/* ------------------------------------------------------------------ */

const TONES = {
  emerald: "bg-emerald-100 text-emerald-700",
  sky: "bg-sky-100 text-sky-700",
  violet: "bg-violet-100 text-violet-700",
  amber: "bg-amber-100 text-amber-700",
  rose: "bg-rose-100 text-rose-600",
};

function KpiTile({ icon: Icon, label, value, tone = "emerald", onClick }) {
  const Wrapper = onClick ? "button" : "div";

  return (
    <Wrapper
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`group relative flex min-w-0 flex-col items-start gap-2 rounded-2xl bg-white p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4 text-left shadow-sm ring-1 ring-stone-900/5 ${
        onClick
          ? "transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-stone-900/5"
          : ""
      }`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${TONES[tone]}`}
      >
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-stone-500">
          {label}
        </p>
        <p className="mt-0.5 break-words text-lg sm:text-xl font-extrabold tabular-nums text-stone-900">
          {value}
        </p>
      </div>

      {onClick && (
        <ArrowRight
          size={16}
          className="absolute right-3 top-3 shrink-0 text-stone-300 sm:static sm:ml-auto transition group-hover:translate-x-0.5 group-hover:text-emerald-600"
        />
      )}
    </Wrapper>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="h-44 sm:h-56 animate-pulse rounded-[2rem] bg-emerald-900/10 lg:col-span-2" />
        <div className="h-44 sm:h-56 animate-pulse rounded-[2rem] bg-stone-200/70" />
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-3xl bg-stone-200/70" />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="h-80 animate-pulse rounded-3xl bg-stone-200/70 xl:col-span-2" />
        <div className="h-80 animate-pulse rounded-3xl bg-stone-200/70" />
      </div>
    </div>
  );
}
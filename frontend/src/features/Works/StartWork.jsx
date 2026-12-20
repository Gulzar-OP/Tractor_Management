import React, { useEffect, useMemo, useState } from "react";
import PageHeader from "../../components/UI/PageHeader";
import { FARMERS, WORKTYPES, WORKRATESDEFAULT, inr } from "../../data/mockData";
import { Play, Pause, RotateCcw, Save, Circle } from "lucide-react";

function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map(v => String(v).padStart(2, "0")).join(":");
}

function getToday() {
  const d = new Date();
  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

export default function StartWork() {
  const [farmerId, setFarmerId] = useState(FARMERS[0]?.id || "");
  const [type, setType] = useState(WORKTYPES[0] || "");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [saved, setSaved] = useState(false);

  const farmer = FARMERS.find(f => f.id === farmerId);
  const rate = WORKRATESDEFAULT.find(r => r.type === type)?.rate || 0;
  const amount = useMemo(() => ((elapsed / 1000) / 3600) * rate, [elapsed, rate]);

  useEffect(() => {
    let timer;
    if (isRunning) {
      timer = setInterval(() => {
        setElapsed(prev => prev + 1000);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning]);
  function handleSave(e) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 1400);
  }

  function handleStartPauseResume() {
    setIsRunning(prev => !prev);
  }

  function handleReset() {
    setIsRunning(false);
    setElapsed(0);
  }

  const actionLabel = isRunning ? "Pause" : elapsed > 0 ? "Resume" : "Start";
  const ActionIcon = isRunning ? Pause : Play;

  const fieldClass = "block w-full min-w-0 max-w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-base outline-none focus:ring-2 focus:ring-emerald-500";
  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-4 p-2 sm:p-4">
      <PageHeader title="Start Work" subtitle="Track your tractor work in real time" />
      <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-5">
        <section className="min-w-0 rounded-2xl bg-emerald-950 p-3 text-white sm:p-6 xl:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-emerald-100">Live stopwatch</span>
            <span className="flex items-center gap-2 text-xs text-emerald-200"><Circle size={10} className={isRunning ? "motion-safe:animate-pulse fill-emerald-400 text-emerald-400" : "text-slate-400"}/>{isRunning ? "Running" : elapsed > 0 ? "Paused" : "Ready"}</span>
          </div>
          <div className="mx-auto my-5 flex aspect-square w-full max-w-[240px] min-w-0 flex-col items-center justify-center rounded-full border-4 border-emerald-400/70 bg-white/5 p-2 text-center sm:max-w-[280px]">
            <p className="text-xs text-emerald-200">ELAPSED TIME</p>
            <p className="max-w-full break-all text-[clamp(1.4rem,7vw,3rem)] font-bold tracking-tight tabular-nums">{formatTime(elapsed)}</p>
            <p className="text-xs text-emerald-200">Hours : Min : Sec</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[{label:"Hourly rate",value:inr(rate)},{label:"Live amount",value:inr(amount)}].map(item => <div key={item.label} className="min-w-0 rounded-xl bg-white/10 p-3"><p className="text-xs text-emerald-200">{item.label}</p><p className="mt-1 break-all text-lg font-bold tabular-nums">{item.value}</p></div>)}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={handleStartPauseResume} className={`flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl px-2 text-sm font-bold ${isRunning ? "bg-amber-500" : "bg-emerald-600"}`}><ActionIcon size={18} className="shrink-0"/>{actionLabel}</button>
            <button type="button" onClick={handleReset} className="flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl bg-white/10 px-2 text-sm font-bold"><RotateCcw size={18} className="shrink-0"/>Reset</button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <div className="min-w-0 rounded-xl bg-white/5 p-2"><p className="text-xs text-emerald-200">Farmer</p><p className="break-words">{farmer?.name || "-"}</p></div>
            <div className="min-w-0 rounded-xl bg-white/5 p-2"><p className="text-xs text-emerald-200">Work type</p><p className="break-words">{type}</p></div>
          </div>
        </section>
        <form onSubmit={handleSave} className="min-w-0 space-y-4 rounded-2xl border border-slate-100 bg-white p-3 sm:p-5 xl:col-span-2">
          <div><h2 className="font-bold text-slate-900">Work details</h2><p className="text-xs text-slate-500">{getToday()}</p></div>
          <label className="block min-w-0 space-y-1 text-sm font-medium">Farmer<select className={fieldClass} value={farmerId} onChange={e=>setFarmerId(e.target.value)}>{FARMERS.map(f=><option key={f.id} value={f.id}>{f.name} - {f.village}</option>)}</select></label>
          <label className="block min-w-0 space-y-1 text-sm font-medium">Work type<select className={fieldClass} value={type} onChange={e=>setType(e.target.value)}>{WORKTYPES.map(t=><option key={t} value={t}>{t}</option>)}</select></label>
          <label className="block min-w-0 space-y-1 text-sm font-medium">Work date<input className={fieldClass} type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
          <label className="block min-w-0 space-y-1 text-sm font-medium">Notes (optional)<textarea className={`${fieldClass} resize-y`} rows={3} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Enter notes..."/></label>
          <button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 text-sm font-bold text-white"><Save size={18}/>Save Work</button>
          {saved && <p role="status" className="break-words rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Demo only: no work record was saved to the backend.</p>}
        </form>
      </div>
    </div>
  );
}

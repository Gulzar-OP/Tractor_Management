import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";

import {
  Phone,
  MapPin,
  Calendar,
  ClipboardList,
  Clock,
  User,
  ArrowLeft,
  FileText,
  X,
  CreditCard,
  CheckCircle2,
  Truck,
  Wallet,
  Receipt,
  BadgeIndianRupee,
  AlertCircle,
  Layers,
  Banknote,
  Timer,
  Wrench,
  Loader2,
  ArchiveRestore,
  FileDown,
  Send,
  Share2,
  Pencil,
  Home,
  Building2,
  IndianRupee,
  Smartphone,
  Landmark,
} from "lucide-react";

import Badge from "../../components/UI/Badge";
import PrimaryButton from "../../components/UI/PrimaryButton";
import {
  buildFarmerStatementPdf,
  downloadBlob,
  toWhatsAppNumber,
} from "../../utils/farmerStatementPdf";

const API_BASE =
  import.meta.env?.VITE_API_BASE_URL || "http://localhost:3000";

const API = `${API_BASE}/api`;

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getDateTimestamp = (date) => {
  if (!date) return null;

  const parsedDate = new Date(date);

  return Number.isNaN(parsedDate.getTime())
    ? null
    : parsedDate.getTime();
};

const getLocalDateBoundary = (date, end = false) => {
  if (!date) return null;

  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(
    year,
    month - 1,
    day,
    end ? 23 : 0,
    end ? 59 : 0,
    end ? 59 : 0,
    end ? 999 : 0
  ).getTime();
};

const formatWorkTime = (totalMinutes = 0) => {
  // Minutes decimal me store hote hain (109.21), dikhane se pehle poore minute me round
  const minutes = Math.round(Math.max(0, Number(totalMinutes || 0)));

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours > 0 && remainingMinutes > 0) {
    return `${hours}h ${remainingMinutes}m`;
  }

  if (hours > 0) {
    return `${hours}h`;
  }

  return `${remainingMinutes}m`;
};

const getWorkAmounts = (work) => {
  const total = Math.max(0, Number(work?.totalAmount || 0));
  const paid = Math.max(0, Number(work?.paidAmount || 0));
  const advance = Math.max(
    0,
    Number(work?.advanceAppliedAmount || 0)
  );

  // paidAmount includes advance adjustment in this accounting model.
  const directPaid = Math.max(0, paid - advance);
  const settled = Math.min(total, paid);
  const due = Math.max(
    0,
    Number(work?.dueAmount ?? total - settled)
  );

  return {
    total,
    paid,
    advance,
    directPaid,
    settled,
    due,
  };
};

/* ---------- Small presentational helpers ---------- */

function StatTile({
  icon: Icon,
  label,
  value,
  tone = "slate",
  hint,
}) {
  const tones = {
    slate: "bg-slate-100 text-slate-600",
    emerald: "bg-emerald-100 text-emerald-700",
    green: "bg-green-100 text-green-700",
    rose: "bg-rose-100 text-rose-600",
    amber: "bg-amber-100 text-amber-700",
    blue: "bg-blue-100 text-blue-700",
    orange: "bg-orange-100 text-orange-700",
  };

  const valueTones = {
    slate: "text-slate-900",
    emerald: "text-slate-900",
    green: "text-green-700",
    rose: "text-rose-600",
    amber: "text-amber-600",
    blue: "text-blue-700",
    orange: "text-orange-700",
  };

  return (
    <div className="min-w-0 rounded-2xl bg-white p-4 shadow-lg shadow-slate-900/5 ring-1 ring-slate-900/5">
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}
        >
          <Icon size={16} />
        </span>

        <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-slate-400 sm:text-xs">
          {label}
        </span>
      </div>

      <p
        className={`mt-3 break-words text-xl font-bold tabular-nums sm:text-2xl ${valueTones[tone]}`}
      >
        {value}
      </p>

      {hint && (
        <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">
          {hint}
        </p>
      )}
    </div>
  );
}

function Donut({ percent }) {
  const safePercent = Math.min(
    100,
    Math.max(0, Number(percent || 0))
  );

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset =
    circumference - (safePercent / 100) * circumference;

  return (
    <div className="relative h-36 w-36">
      <svg
        viewBox="0 0 128 128"
        className="h-full w-full -rotate-90"
      >
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          strokeWidth="12"
          className="stroke-slate-100"
        />

        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-emerald-500 transition-all duration-700"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold text-slate-900">
          {safePercent}%
        </span>

        <span className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
          Settled
        </span>
      </div>
    </div>
  );
}

function SideRow({ icon: Icon, children }) {
  return (
    <div className="flex items-start gap-3 text-sm text-slate-700">
      <Icon
        size={16}
        className="mt-0.5 shrink-0 text-emerald-600"
      />

      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

/* ---------- Page ---------- */

const FARMER_PROFILE_FIELDS = [
  {
    name: "name",
    label: "Farmer name",
    required: true,
    icon: User,
    placeholder: "e.g. Ramesh Kumar",
    full: true,
  },
  {
    name: "fatherName",
    label: "Father’s name",
    icon: User,
    placeholder: "Father’s name",
  },
  {
    name: "phone",
    label: "Phone",
    type: "tel",
    inputMode: "tel",
    icon: Phone,
    placeholder: "Mobile number",
  },
  { name: "village", label: "Village", icon: Home, placeholder: "Village" },
  {
    name: "district",
    label: "District",
    icon: Building2,
    placeholder: "District",
  },
  {
    name: "notes",
    label: "Notes",
    multiline: true,
    icon: FileText,
    placeholder: "Anything worth remembering about this farmer...",
    full: true,
  },
];

const modalInputCls =
  "block w-full rounded-2xl border border-stone-200 bg-stone-50 py-3 pl-11 pr-4 text-sm font-semibold text-stone-800 outline-none transition placeholder:font-normal placeholder:text-stone-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 disabled:opacity-60";

function FarmerProfileForm({ farmer, farmerId, onSave, onCancel }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      FARMER_PROFILE_FIELDS.map(({ name }) => [name, farmer[name] ?? ""])
    )
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const firstFieldRef = useRef(null);

  // Sirf wahi fields jo badli hain
  const changes = useMemo(() => {
    const diff = {};
    for (const { name } of FARMER_PROFILE_FIELDS) {
      const value = String(values[name]).trim();
      if (value !== String(farmer[name] ?? "").trim()) {
        diff[name] = value;
      }
    }
    return diff;
  }, [values, farmer]);

  const changedCount = Object.keys(changes).length;

  const initials =
    String(farmer.name || "")
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?";

  // Dialog khulte hi pehla field focus (sirf ek baar)
  useEffect(() => {
    firstFieldRef.current?.focus();
  }, []);

  // Background scroll lock
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Esc se band (save chal raha ho to nahi)
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !saving) onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [saving, onCancel]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    if (!String(values.name).trim()) {
      setError("Farmer name is required.");
      firstFieldRef.current?.focus();
      return;
    }
    if (!changedCount) {
      onCancel();
      return;
    }

    setError("");
    setSaving(true);
    try {
      const { data } = await axios.put(
        `${API}/farmer/update/${farmerId}`,
        changes,
        { withCredentials: true }
      );
      if (!data?.success || data.farmer?._id !== farmer._id) {
        throw new Error("Unexpected farmer returned by the server");
      }
      const savedFields = Object.fromEntries(
        Object.keys(changes).map((name) => [name, data.farmer[name] ?? ""])
      );
      onSave(data.farmer._id, savedFields);
    } catch (error) {
      setError(error.response?.data?.message || "Could not update farmer details.");
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      style={{ animation: "fd-fade 0.18s ease-out" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onCancel();
      }}
    >
      <style>{`
        @keyframes fd-fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes fd-pop {
          from { opacity: 0; transform: translateY(16px) scale(0.98) }
          to { opacity: 1; transform: translateY(0) scale(1) }
        }
      `}</style>

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="farmer-profile-heading"
        className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl shadow-black/30 sm:max-h-[90vh] sm:rounded-[2rem]"
        style={{ animation: "fd-pop 0.22s ease-out" }}
      >
        {/* Header */}
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 px-6 py-5 text-white sm:px-8 sm:py-6">
          <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border-[28px] border-white/5" />

          <div className="relative flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-lg font-extrabold text-emerald-800 shadow-xl shadow-black/20">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <h2
                id="farmer-profile-heading"
                className="text-xl font-extrabold tracking-tight"
              >
                Edit farmer details
              </h2>
              <p className="mt-0.5 truncate text-sm text-emerald-100/80">
                {farmer.name || "Unnamed farmer"}
              </p>
            </div>

            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              aria-label="Close"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20 transition hover:bg-white/20 disabled:opacity-50"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <fieldset
            disabled={saving}
            className="m-0 grid min-w-0 grid-cols-1 gap-5 border-0 px-6 py-6 sm:grid-cols-2 sm:px-8"
          >
            {FARMER_PROFILE_FIELDS.map(
              ({
                name,
                label,
                required,
                type,
                inputMode,
                multiline,
                icon: Icon,
                placeholder,
                full,
              }, index) => {
                const props = {
                  id: `farmer-${name}`,
                  name,
                  required,
                  placeholder,
                  value: values[name],
                  onChange: (event) => {
                    setError("");
                    setValues((current) => ({
                      ...current,
                      [name]: event.target.value,
                    }));
                  },
                  className: modalInputCls,
                };

                const edited = name in changes;

                return (
                  <div key={name} className={full ? "sm:col-span-2" : ""}>
                    <label
                      htmlFor={props.id}
                      className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-stone-400"
                    >
                      <span>
                        {label}
                        {required && <span className="ml-0.5 text-rose-500">*</span>}
                      </span>
                      {edited && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold normal-case tracking-normal text-amber-700">
                          Edited
                        </span>
                      )}
                    </label>

                    <div className="relative">
                      <Icon
                        size={17}
                        className={`pointer-events-none absolute left-4 text-stone-400 ${
                          multiline ? "top-3.5" : "top-1/2 -translate-y-1/2"
                        }`}
                      />
                      {multiline ? (
                        <textarea {...props} rows={3} className={`${modalInputCls} resize-none`} />
                      ) : (
                        <input
                          {...props}
                          ref={index === 0 ? firstFieldRef : undefined}
                          type={type || "text"}
                          inputMode={inputMode}
                        />
                      )}
                    </div>
                  </div>
                );
              }
            )}
          </fieldset>
          </div>

          {/* Footer */}
          <div className="shrink-0 border-t border-stone-100 bg-stone-50/80 px-6 py-4 sm:px-8">
            {error && (
              <p
                role="alert"
                className="mb-3 flex items-start gap-2 rounded-2xl bg-rose-50 p-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200"
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-stone-400">
                {changedCount > 0
                  ? `${changedCount} change${changedCount === 1 ? "" : "s"} not saved yet`
                  : "No changes yet"}
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={onCancel}
                  className="flex-1 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-stone-600 ring-1 ring-stone-200 transition hover:bg-stone-100 disabled:opacity-50 sm:flex-none"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || changedCount === 0}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none sm:flex-none"
                >
                  {saving ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

const PAY_METHODS = [
  { id: "CASH", label: "Cash", icon: Banknote },
  { id: "UPI", label: "UPI", icon: Smartphone },
  { id: "CARD", label: "Card", icon: CreditCard },
  { id: "BANK", label: "Bank", icon: Landmark },
];

const round2 = (v) => Math.round((Number(v) + Number.EPSILON) * 100) / 100;

// Backend jaisa hi FIFO hisaab (preview ke liye): purana kaam pehle,
// paisa khatam hone ke baad ka due maaf (agar waive on ho)
function allocateDue(dueWorks, received, waive) {
  let remaining = round2(received);
  let waiveLeft = round2(waive);

  return dueWorks.map((work) => {
    const due = getWorkAmounts(work).due;
    const applied = round2(Math.min(remaining, due));
    const waived = round2(Math.min(waiveLeft, round2(due - applied)));

    remaining = round2(remaining - applied);
    waiveLeft = round2(waiveLeft - waived);

    return {
      work,
      due,
      applied,
      waived,
      left: round2(due - applied - waived),
    };
  });
}

function StepBtn({ onClick, disabled, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="h-10 shrink-0 rounded-xl bg-white px-3 text-xs font-extrabold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function PayAllDialog({ farmer, dueWorks, onClose, onDone }) {
  const totalDue = useMemo(
    () => round2(dueWorks.reduce((sum, w) => sum + getWorkAmounts(w).due, 0)),
    [dueWorks]
  );

  const [amount, setAmount] = useState(String(totalDue));
  const [method, setMethod] = useState("CASH");
  const [note, setNote] = useState("");
  const [waiveOn, setWaiveOn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const numericAmount = amount === "" ? 0 : Number(amount);
  const tooMuch = Number.isFinite(numericAmount) && numericAmount > totalDue + 0.001;
  const valid = Number.isFinite(numericAmount) && numericAmount > 0 && !tooMuch;

  const currentWaive =
    valid && numericAmount < totalDue ? round2(totalDue - numericAmount) : 0;
  const settling = waiveOn && currentWaive > 0;
  // Farmer se kam se kam 1 paisa lena hai
  const maxWaive = Math.max(round2(totalDue - 0.01), 0);
  const stillDue = valid ? round2(totalDue - numericAmount - (settling ? currentWaive : 0)) : totalDue;

  const rows = useMemo(
    () => (valid ? allocateDue(dueWorks, numericAmount, settling ? currentWaive : 0) : []),
    [dueWorks, valid, numericAmount, settling, currentWaive]
  );

  const setWaive = (value) => {
    const w = Math.min(Math.max(Math.floor(Number(value) || 0), 0), Math.floor(maxWaive));
    setError("");
    setAmount(String(round2(totalDue - w)));
  };

  const adjustWaive = (delta) => setWaive(currentWaive + delta);

  const roundOffTo = (n) => {
    const target = Math.floor(totalDue / n) * n;
    if (target <= 0 || target >= totalDue) return;
    setAmount(String(target));
  };

  const toggleWaive = () => {
    setError("");
    setWaiveOn((v) => !v);
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [saving, onClose]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    if (!valid) {
      setError(
        tooMuch
          ? `Amount cannot be more than the total due (${formatCurrency(totalDue)}).`
          : "Enter a valid amount."
      );
      return;
    }

    setError("");
    setSaving(true);

    try {
      const res = await axios.post(
        `${API}/payment/farmer-due`,
        {
          farmerID: farmer._id,
          amount: numericAmount,
          paymentMethod: method,
          note: note.trim(),
          waiveRemaining: settling,
        },
        { withCredentials: true }
      );

      if (!res.data?.success) {
        setError(res.data?.message || "Payment failed.");
        return;
      }

      onDone(res.data?.message || "Payment recorded");
    } catch (err) {
      setError(err.response?.data?.message || "Could not record the payment.");
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      style={{ animation: "fd-fade 0.18s ease-out" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <style>{`
        @keyframes fd-fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes fd-pop {
          from { opacity: 0; transform: translateY(16px) scale(0.98) }
          to { opacity: 1; transform: translateY(0) scale(1) }
        }
      `}</style>

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-all-heading"
        className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl shadow-black/30 sm:max-h-[90vh] sm:rounded-[2rem]"
        style={{ animation: "fd-pop 0.22s ease-out" }}
      >
        {/* Header */}
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 px-6 py-5 text-white sm:px-8 sm:py-6">
          <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border-[28px] border-white/5" />

          <div className="relative flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-800 shadow-xl shadow-black/20">
              <Wallet size={26} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 id="pay-all-heading" className="text-xl font-extrabold tracking-tight">
                Pay all dues
              </h2>
              <p className="mt-0.5 truncate text-sm text-emerald-100/80">
                {farmer.name} • {dueWorks.length} work{dueWorks.length === 1 ? "" : "s"} pending
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              aria-label="Close"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20 transition hover:bg-white/20 disabled:opacity-50"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <fieldset disabled={saving} className="m-0 min-w-0 space-y-5 border-0 px-6 py-6 sm:px-8">
            {/* Total due */}
            <div className="rounded-2xl bg-rose-50 p-4 ring-1 ring-rose-100">
              <p className="text-xs font-bold uppercase tracking-wide text-rose-600">
                Total due (all works)
              </p>
              <p className="mt-1 text-3xl font-extrabold tabular-nums text-rose-700">
                {formatCurrency(totalDue)}
              </p>
            </div>

            {/* Works list with live preview */}
            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-stone-400">
                Works (purana pehle)
              </span>

              <ul className="max-h-56 divide-y divide-stone-100 overflow-y-auto rounded-2xl ring-1 ring-stone-200">
                {dueWorks.map((work, i) => {
                  const row = rows[i];
                  const due = getWorkAmounts(work).due;

                  return (
                    <li key={work._id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-stone-800">
                          {work.fieldName || "Field not specified"}
                        </p>
                        <p className="truncate text-xs text-stone-400">
                          {work.workType || work.type || "Work"} • {formatDate(work.date)}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="font-bold tabular-nums text-stone-800">{formatCurrency(due)}</p>
                        {row && (
                          <p className="text-[11px] font-semibold">
                            {row.applied > 0 && (
                              <span className="text-emerald-600">Pay {formatCurrency(row.applied)}</span>
                            )}
                            {row.waived > 0 && (
                              <span className="ml-1.5 text-amber-600">Maaf {formatCurrency(row.waived)}</span>
                            )}
                            {row.left > 0 && (
                              <span className="ml-1.5 text-rose-600">Due {formatCurrency(row.left)}</span>
                            )}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="pay-all-amount" className="mb-2 block text-xs font-bold uppercase tracking-wide text-stone-400">
                Amount received
              </label>
              <div className="relative">
                <IndianRupee
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <input
                  id="pay-all-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => {
                    setError("");
                    setAmount(e.target.value);
                  }}
                  onWheel={(e) => e.currentTarget.blur()}
                  placeholder="0.00"
                  className={`${modalInputCls} py-4 text-xl font-extrabold tabular-nums`}
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setAmount(String(totalDue))}
                  className="rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                >
                  Pay full due
                </button>
                <button
                  type="button"
                  onClick={() => setAmount(String(Math.ceil(totalDue / 2)))}
                  className="rounded-full bg-stone-100 px-3.5 py-1.5 text-xs font-bold text-stone-600 transition hover:bg-stone-200"
                >
                  Pay half
                </button>
              </div>

              {tooMuch && (
                <p className="mt-2 text-xs font-medium text-rose-600">
                  Amount total due ({formatCurrency(totalDue)}) se zyada nahi ho sakta. Extra ke liye Farmer Advance use karo.
                </p>
              )}
            </div>

            {/* Waive */}
            <div className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-extrabold text-emerald-900">Baaki maaf karo (settle)</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-emerald-700">
                    Kam paisa lekar saare khet settle karo. Maaf rakam last ke khet se kategi,
                    due me nahi dikhegi.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={waiveOn}
                  aria-label="Baaki maaf karo"
                  onClick={toggleWaive}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    waiveOn ? "bg-emerald-600" : "bg-stone-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                      waiveOn ? "left-[1.35rem]" : "left-0.5"
                    }`}
                  />
                </button>
              </div>

              {waiveOn && (
                <div className="mt-4 space-y-3">
                  <div>
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-emerald-800/70">
                      Maaf ki rakam
                    </span>
                    <div className="flex items-center gap-1.5">
                      <StepBtn onClick={() => adjustWaive(-10)} disabled={currentWaive <= 0}>−10</StepBtn>
                      <StepBtn onClick={() => adjustWaive(-1)} disabled={currentWaive <= 0}>−1</StepBtn>
                      <div className="relative min-w-0 flex-1">
                        <IndianRupee
                          size={15}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-700/60"
                        />
                        <input
                          type="number"
                          min="0"
                          step="1"
                          inputMode="numeric"
                          aria-label="Waive amount"
                          value={currentWaive > 0 ? String(currentWaive) : ""}
                          onChange={(e) => setWaive(e.target.value)}
                          onWheel={(e) => e.currentTarget.blur()}
                          placeholder="0"
                          className="w-full rounded-xl border border-emerald-200 bg-white py-2.5 pl-8 pr-2 text-center text-base font-extrabold tabular-nums text-emerald-900 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                        />
                      </div>
                      <StepBtn onClick={() => adjustWaive(1)} disabled={currentWaive + 1 > maxWaive}>+1</StepBtn>
                      <StepBtn onClick={() => adjustWaive(10)} disabled={currentWaive + 1 > maxWaive}>+10</StepBtn>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {[10, 20, 50, 100].map((v) => (
                      <button
                        key={v}
                        type="button"
                        disabled={v > maxWaive}
                        onClick={() => setWaive(v)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                          currentWaive === v
                            ? "bg-emerald-600 text-white"
                            : "bg-white text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                        }`}
                      >
                        ₹{v} maaf
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={currentWaive === 0}
                      onClick={() => setAmount(String(totalDue))}
                      className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Reset
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-800/70">
                      Round off
                    </span>
                    {[10, 50, 100].map((n) => {
                      const target = Math.floor(totalDue / n) * n;
                      const disabled = target <= 0 || target >= totalDue;
                      return (
                        <button
                          key={n}
                          type="button"
                          disabled={disabled}
                          onClick={() => roundOffTo(n)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                            !disabled && valid && numericAmount === target
                              ? "bg-emerald-600 text-white"
                              : "bg-white text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                          }`}
                        >
                          {disabled ? `₹${n}` : formatCurrency(target)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Method */}
            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-stone-400">
                Payment method
              </span>
              <div className="grid grid-cols-4 gap-2">
                {PAY_METHODS.map(({ id, label, icon: Icon }) => {
                  const active = method === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setMethod(id)}
                      aria-pressed={active}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl py-3 text-xs font-bold transition ${
                        active
                          ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25"
                          : "bg-stone-50 text-stone-500 ring-1 ring-stone-200 hover:bg-stone-100"
                      }`}
                    >
                      <Icon size={18} />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Note */}
            <div>
              <label htmlFor="pay-all-note" className="mb-2 block text-xs font-bold uppercase tracking-wide text-stone-400">
                Notes (optional)
              </label>
              <div className="relative">
                <FileText size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  id="pay-all-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Received through UPI"
                  className={modalInputCls}
                />
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-2 rounded-2xl bg-stone-50 p-4 text-sm ring-1 ring-stone-100">
              <div className="flex items-center justify-between">
                <span className="text-stone-500">Total due</span>
                <span className="font-bold tabular-nums text-stone-800">{formatCurrency(totalDue)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-500">Received</span>
                <span className="font-bold tabular-nums text-emerald-700">{formatCurrency(valid ? numericAmount : 0)}</span>
              </div>
              {settling && (
                <div className="flex items-center justify-between">
                  <span className="text-stone-500">Baaki maaf (waived)</span>
                  <span className="font-bold tabular-nums text-amber-700">{formatCurrency(currentWaive)}</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-stone-200 pt-2">
                <span className="text-stone-500">Remaining due</span>
                <span className={`text-base font-extrabold tabular-nums ${stillDue > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                  {formatCurrency(stillDue)}
                </span>
              </div>
            </div>
          </fieldset>
          </div>

          {/* Footer */}
          <div className="shrink-0 border-t border-stone-100 bg-stone-50/80 px-6 py-4 sm:px-8">
            {error && (
              <p
                role="alert"
                className="mb-3 flex items-start gap-2 rounded-2xl bg-rose-50 p-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200"
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                {error}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={onClose}
                className="rounded-2xl bg-white px-5 py-3 text-sm font-bold text-stone-600 ring-1 ring-stone-200 transition hover:bg-stone-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || !valid}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                {saving
                  ? "Saving..."
                  : settling
                    ? `Settle ${formatCurrency(numericAmount)} (${formatCurrency(currentWaive)} maaf)`
                    : valid
                      ? `Pay ${formatCurrency(numericAmount)}`
                      : "Pay"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

export default function FarmerDetails() {
  const { farmerId } = useParams();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const isOwner = user?.role === "owner";

  const [farmer, setFarmer] = useState(null);
  const [editingFarmerId, setEditingFarmerId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
  });

  // Advance ledger check/repair modal
  const [ledger, setLedger] = useState({
    open: false,
    loading: false,
    applying: false,
    data: null,
  });
  const [restoring, setRestoring] = useState(false);

  // "Pay all dues" dialog
  const [payAllOpen, setPayAllOpen] = useState(false);

  // Advance: kitna diya / kitna use hua / kitna bacha
  const [advanceHistory, setAdvanceHistory] = useState(null);
  const [showAllLots, setShowAllLots] = useState(false);

  // "download" | "share" | "send" | "" (kaun sa PDF action chal raha hai)
  const [pdfBusy, setPdfBusy] = useState("");

  /* ---------- Fetch Farmer ---------- */

  const fetchDetails = useCallback(
    async (signal) => {
      if (!farmerId) {
        setFarmer(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const res = await axios.get(
          `${API}/farmer/${farmerId}`,
          {
            withCredentials: true,
            signal,
          }
        );

        setFarmer(
          res.data?.farmer || res.data || null
        );
      } catch (error) {
        if (
          error.code === "ERR_CANCELED" ||
          error.name === "CanceledError"
        ) {
          return;
        }

        console.error("Farmer fetch error:", error);

        toast.error(
          error.response?.data?.message ||
            "Failed to fetch farmer"
        );

        setFarmer(null);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [farmerId]
  );

  useEffect(() => {
    setEditingFarmerId(null);
    const controller = new AbortController();

    fetchDetails(controller.signal);

    return () => controller.abort();
  }, [fetchDetails]);

  const fetchAdvanceHistory = useCallback(async () => {
    if (!farmerId) return;

    try {
      const res = await axios.get(`${API}/farmer/advance/${farmerId}/ledger`, {
        withCredentials: true,
      });

      setAdvanceHistory({
        summary: res.data?.summary || null,
        lots: res.data?.lots || [],
      });
    } catch {
      // Advance detail optional hai, page ko na tode
      setAdvanceHistory(null);
    }
  }, [farmerId]);

  useEffect(() => {
    fetchAdvanceHistory();
  }, [fetchAdvanceHistory]);

  /* ---------- Farmer Summary ---------- */

  const initials = useMemo(() => {
    const name = farmer?.name || "";

    return name
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [farmer?.name]);

  const works = farmer?.works || [];

  const totalWorks = works.length;

  const dueAmount = Math.max(
    0,
    Number(farmer?.totalDueAmount || 0)
  );

  const settledAmount = Math.max(
    0,
    Number(farmer?.totalPaidAmount || 0)
  );

  const billedAmount = Math.max(
    0,
    Number(farmer?.totalBilledAmount || 0)
  );

  const advanceAmount = Math.max(
    0,
    Number(farmer?.advanceAmount || 0)
  );

  // Total accumulated work minutes
  const totalWorkMinutes = Math.round(
    Math.max(0, Number(farmer?.totalWorkMinutes || 0))
  );

  const totalWorkHours = Math.floor(
    totalWorkMinutes / 60
  );

  const remainingWorkMinutes =
    totalWorkMinutes % 60;

  const formattedTotalWorkTime =
    formatWorkTime(totalWorkMinutes);

  // Advance already used against work records.
  const totalAdvanceApplied = works.reduce(
    (sum, work) =>
      sum +
      Math.max(
        0,
        Number(work?.advanceAppliedAmount || 0)
      ),
    0
  );

  // Direct payment excludes advance adjustment.
  const directPaidAmount = Math.max(
    0,
    settledAmount - totalAdvanceApplied
  );

  const status =
    dueAmount > 0
      ? settledAmount > 0
        ? "Partial"
        : "Due"
      : advanceAmount > 0
        ? "Advance"
        : "Paid";

  const paidPercent =
    billedAmount > 0
      ? Math.min(
          100,
          Math.round(
            (settledAmount / billedAmount) * 100
          )
        )
      : 0;

  /* ---------- Filters ---------- */

  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => {
      if (name === "startDate") {
        return {
          ...prev,
          startDate: value,
          endDate:
            prev.endDate && value > prev.endDate
              ? ""
              : prev.endDate,
        };
      }

      return {
        ...prev,
        [name]: value,
      };
    });
  };

  const clearFilters = () => {
    setFilters({
      startDate: "",
      endDate: "",
    });
  };

  const hasFilters = Boolean(
    filters.startDate || filters.endDate
  );

  const filteredWorks = useMemo(() => {
    const start = getLocalDateBoundary(
      filters.startDate,
      false
    );

    const end = getLocalDateBoundary(
      filters.endDate,
      true
    );

    return [...works]
      .filter((work) => {
        if (start === null && end === null) {
          return true;
        }

        const workDate = getDateTimestamp(work?.date);

        if (workDate === null) return false;

        if (start !== null && workDate < start) {
          return false;
        }

        if (end !== null && workDate > end) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const dateA = getDateTimestamp(a?.date) || 0;
        const dateB = getDateTimestamp(b?.date) || 0;

        return dateB - dateA;
      });
  }, [works, filters.startDate, filters.endDate]);

  // Total minutes for currently filtered work records
  const filteredTotalMinutes = useMemo(() => {
    return Math.round(
      filteredWorks.reduce(
        (sum, work) =>
          sum + Math.max(0, Number(work?.totalMinutes || 0)),
        0
      )
    );
  }, [filteredWorks]);

  // Saare due works (STOPPED), purana pehle. Backend bhi yahi works leta hai.
  const dueWorks = useMemo(
    () =>
      works
        .filter((w) => w?.status === "STOPPED" && getWorkAmounts(w).due > 0)
        .sort(
          (a, b) =>
            (getDateTimestamp(a?.date) || 0) - (getDateTimestamp(b?.date) || 0)
        ),
    [works]
  );

  const payableDue = round2(
    dueWorks.reduce((sum, w) => sum + getWorkAmounts(w).due, 0)
  );

  /* ---------- Ledger check / repair + restore ---------- */

  const REPAIR_URL = `${API}/farmer/${farmerId}/advance-reconciliation/repair`;

  // Step 1: bina apply ke sirf plan mangta hai (kuch badalta nahi)
  const checkLedger = async () => {
    setLedger({ open: true, loading: true, applying: false, data: null });

    try {
      const res = await axios.post(REPAIR_URL, {}, { withCredentials: true });
      setLedger({ open: true, loading: false, applying: false, data: res.data });
    } catch (error) {
      setLedger({ open: false, loading: false, applying: false, data: null });
      toast.error(
        error.response?.data?.message || "Could not check advance ledger"
      );
    }
  };

  // Step 2: owner confirm kare to asli fix
  const applyLedgerRepair = async () => {
    setLedger((prev) => ({ ...prev, applying: true }));

    try {
      const res = await axios.post(
        REPAIR_URL,
        { apply: true },
        { withCredentials: true }
      );

      toast.success(res.data?.message || "Ledger repaired");
      setLedger({ open: false, loading: false, applying: false, data: null });
      fetchDetails();
      fetchAdvanceHistory();
    } catch (error) {
      setLedger((prev) => ({ ...prev, applying: false }));
      toast.error(
        error.response?.data?.message || "Ledger repair failed"
      );
    }
  };

  const closeLedger = () => {
    if (ledger.applying) return;
    setLedger({ open: false, loading: false, applying: false, data: null });
  };

  const handleRestore = async () => {
    try {
      setRestoring(true);
      await axios.post(
        `${API}/farmer/restore/${farmerId}`,
        {},
        { withCredentials: true }
      );
      toast.success("Farmer restored");
      fetchDetails();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not restore farmer"
      );
    } finally {
      setRestoring(false);
    }
  };

  /* ---------- Statement PDF: download / share / send ---------- */

  const whatsAppNumber = toWhatsAppNumber(farmer?.phone);
  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  // Is farmer ke saare SUCCESS payments (100-100 ke pages me)
  const fetchFarmerPayments = async () => {
    const all = [];
    let page = 1;
    let totalPages = 1;

    do {
      const res = await axios.get(`${API}/payment/records`, {
        params: { farmerID: farmerId, status: "SUCCESS", page, limit: 100 },
        withCredentials: true,
      });

      all.push(...(res.data?.payments || []));
      totalPages = res.data?.pagination?.totalPages || 1;
      page += 1;
    } while (page <= totalPages && page <= 20);

    return all;
  };

  const buildStatement = async () => {
    const payments = await fetchFarmerPayments();

    return buildFarmerStatementPdf({
      farmer,
      works,
      payments,
      generatedBy: user?.name || "",
      advanceSummary: advanceHistory?.summary || null,
    });
  };

  const statementMessage = () =>
    [
      `Assalamu Alaikum ${farmer?.name || ""} sahab,`,
      `${user?.name ? `${user.name} ki taraf se ` : ""}aapka hisaab:`,
      `• Kul kaam: ${formatCurrency(billedAmount)}`,
      `• Jama (paid): ${formatCurrency(settledAmount)}`,
      `• Baaki (due): ${formatCurrency(dueAmount)}`,
      `• Advance: ${formatCurrency(advanceAmount)}`,
      "Poora statement PDF me hai. Dhanyavaad.",
    ].join("\n");

  const runPdfAction = async (kind, action) => {
    if (pdfBusy) return;

    try {
      setPdfBusy(kind);
      await action();
    } catch (error) {
      if (error?.name === "AbortError") return; // share sheet band kar di
      console.error("Statement PDF error:", error);
      toast.error(
        error.response?.data?.message || "Could not create the PDF"
      );
    } finally {
      setPdfBusy("");
    }
  };

  const downloadStatement = () =>
    runPdfAction("download", async () => {
      const { blob, fileName } = await buildStatement();
      downloadBlob(blob, fileName);
      toast.success("PDF download ho gaya");
    });

  // Phone ki share sheet: yahin se kisi bhi app / contact ko bhej sakte ho
  const shareStatement = () =>
    runPdfAction("share", async () => {
      const { blob, fileName } = await buildStatement();
      const file = new File([blob], fileName, { type: "application/pdf" });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${farmer?.name || "Farmer"} statement`,
          text: statementMessage(),
        });
        return;
      }

      downloadBlob(blob, fileName);
      toast("Share is device par support nahi, PDF download kar diya.");
    });

  // Farmer ko bhejo.
  // Mobile: share sheet me sirf PDF file (text ke saath kai phones par file drop ho jati hai),
  // message clipboard me copy ho jata hai. Desktop: PDF download + WhatsApp chat, PDF haath se attach.
  const sendToFarmer = () =>
    runPdfAction("send", async () => {
      const { blob, fileName } = await buildStatement();
      const file = new File([blob], fileName, { type: "application/pdf" });
      const text = statementMessage();

      if (canNativeShare && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.clipboard?.writeText(text);
        } catch {
          // clipboard optional
        }

        try {
          await navigator.share({
            files: [file],
            title: `${farmer?.name || "Farmer"} statement`,
          });
          toast.success("Message bhi copy hai, chat me paste kar sakte ho.");
          return;
        } catch (error) {
          if (error?.name === "AbortError") return;
          // NotAllowedError etc: neeche wale tareeke par chale jao
        }
      }

      downloadBlob(blob, fileName);

      const url = `https://wa.me/${whatsAppNumber}?text=${encodeURIComponent(text)}`;
      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) window.location.href = url;

      toast(
        `"${fileName}" download ho gayi. WhatsApp chat me clip (📎) → Document se us PDF ko attach karke bhejo.`,
        { duration: 9000 }
      );
    });

  /* ---------- Payment Navigation ---------- */

  const handlePayClick = (work) => {
    const amounts = getWorkAmounts(work);

    if (amounts.due <= 0) {
      toast.error("This work is already settled.");
      return;
    }

    navigate("/payments", {
      state: {
        workId: work._id,
        farmerID: farmer?._id,
        driverID: work.driverID || work.createdBy,
        farmerName: farmer?.name,
        workType: work.workType || work.type,
        dueAmount: amounts.due,
        totalAmount: amounts.total,
      },
    });
  };

  const handleRecordPayment = () => {
    if (dueAmount <= 0) {
      toast.error("There is no outstanding due.");
      return;
    }

    navigate("/payments", {
      state: {
        farmerID: farmer?._id,
        farmerName: farmer?.name,
        dueAmount,
      },
    });
  };

  const lastWorkDate =
    farmer?.lastWorkDate ||
    filteredWorks[0]?.date ||
    works[0]?.date;

  /* ---------- Loading ---------- */

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50">
        <div className="h-64 animate-pulse bg-emerald-900/80" />

        <div className="mx-auto -mt-12 max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-white shadow"
              />
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="h-96 animate-pulse rounded-3xl bg-white shadow" />

            <div className="h-96 animate-pulse rounded-3xl bg-white shadow" />
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Not Found ---------- */

  if (!farmer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 p-6">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl ring-1 ring-slate-900/5">
          <User className="mx-auto h-12 w-12 text-slate-300" />

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Farmer Not Found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Farmer details could not be loaded.
          </p>

          <PrimaryButton
            onClick={() => navigate("/farmers")}
            className="mt-6 inline-flex items-center"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to Farmers
          </PrimaryButton>
        </div>
      </div>
    );
  }

  const canEditProfile = isOwner && farmer._id === farmerId;
  const isEditingProfile = canEditProfile && editingFarmerId === farmerId;

  /* ---------- Main ---------- */

  return (
    <div className="min-h-screen bg-stone-50 pb-12">
      {/* HERO */}

      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 pb-20 pt-6">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[40px] border-white/5" />

        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full border-[40px] border-white/5" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate("/farmers")}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-medium text-emerald-50 backdrop-blur transition hover:bg-white/20"
          >
            <ArrowLeft size={15} />
            All Farmers
          </button>

          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-xl font-extrabold text-emerald-800 shadow-2xl shadow-black/20 sm:h-20 sm:w-20 sm:rounded-3xl sm:text-2xl">
                {initials || <User />}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="break-words text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {farmer.name || "Unnamed Farmer"}
                  </h1>

                  <Badge status={status} />
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-emerald-100/90">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={14} />
                    {farmer.village || "Village not available"}
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <Phone size={14} />
                    {farmer.phone || "-"}
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={14} />
                    Last work: {formatDate(lastWorkDate)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {canEditProfile && !isEditingProfile && (
                <button
                  type="button"
                  onClick={() => setEditingFarmerId(farmerId)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3 text-sm font-bold text-white ring-1 ring-white/25 transition hover:bg-white/20"
                >
                  <Pencil size={16} />
                  Edit details
                </button>
              )}

              <button
                type="button"
                onClick={downloadStatement}
                disabled={Boolean(pdfBusy)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 px-4 py-3 text-sm font-bold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20 disabled:opacity-60"
              >
                {pdfBusy === "download" ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <FileDown size={16} />
                )}
                {pdfBusy === "download" ? "Preparing..." : "PDF"}
              </button>

              {canNativeShare && (
                <button
                  type="button"
                  onClick={shareStatement}
                  disabled={Boolean(pdfBusy)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 px-4 py-3 text-sm font-bold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20 disabled:opacity-60"
                >
                  {pdfBusy === "share" ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Share2 size={16} />
                  )}
                  Share
                </button>
              )}

              {whatsAppNumber && (
                <button
                  type="button"
                  onClick={sendToFarmer}
                  disabled={Boolean(pdfBusy)}
                  title={`Send statement to ${farmer.phone}`}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-4 py-3 text-sm font-extrabold text-emerald-950 shadow-lg shadow-black/20 transition hover:bg-emerald-300 disabled:opacity-60"
                >
                  {pdfBusy === "send" ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}
                  {pdfBusy === "send" ? "Preparing..." : "Send to farmer"}
                </button>
              )}

              {payableDue > 0 && (
                <button
                  type="button"
                  onClick={() => setPayAllOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-amber-950 shadow-xl shadow-black/20 transition hover:bg-amber-300 active:scale-[0.98]"
                >
                  <Wallet size={17} />
                  Pay all dues
                </button>
              )}

              {dueAmount > 0 && (
                <button
                  onClick={handleRecordPayment}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-emerald-800 shadow-xl shadow-black/20 transition hover:bg-emerald-50 active:scale-[0.98]"
                >
                  <CreditCard size={17} />
                  Record Payment
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {isEditingProfile && (
          <FarmerProfileForm
            key={farmerId}
            farmer={farmer}
            farmerId={farmerId}
            onCancel={() => setEditingFarmerId(null)}
            onSave={(updatedId, savedFields) => {
              setFarmer((current) =>
                current?._id === updatedId ? { ...current, ...savedFields } : current
              );
              setEditingFarmerId((current) => current === farmerId ? null : current);
              toast.success("Farmer details updated");
            }}
          />
        )}

        {farmer.isArchived && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
            <p className="text-sm font-semibold text-amber-900">
              This farmer is archived. New work cannot be added until restored.
            </p>

            {isOwner && (
              <button
                type="button"
                onClick={handleRestore}
                disabled={restoring}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-amber-600 disabled:opacity-60"
              >
                {restoring ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <ArchiveRestore size={15} />
                )}
                Restore farmer
              </button>
            )}
          </div>
        )}

        {/* STAT STRIP */}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 lg:gap-4">
          <StatTile
            icon={Layers}
            label="Works"
            value={totalWorks}
            tone="slate"
          />

          <StatTile
            icon={Receipt}
            label="Billed"
            value={formatCurrency(billedAmount)}
            tone="emerald"
          />

          <StatTile
            icon={Banknote}
            label="Direct Paid"
            value={formatCurrency(directPaidAmount)}
            tone="blue"
            hint="Actual payments"
          />

          <StatTile
            icon={BadgeIndianRupee}
            label="Advance Used"
            value={formatCurrency(totalAdvanceApplied)}
            tone="green"
            hint="Adjusted in works"
          />

          <StatTile
            icon={AlertCircle}
            label="Due"
            value={formatCurrency(dueAmount)}
            tone="rose"
          />

          <StatTile
            icon={Wallet}
            label="Available Advance"
            value={formatCurrency(advanceAmount)}
            tone="amber"
            hint="Remaining credit"
          />

          {/* NEW: TOTAL WORK TIME */}

          <StatTile
            icon={Clock}
            label="Total Work Time"
            value={formattedTotalWorkTime}
            tone="orange"
            hint={`${totalWorkMinutes.toLocaleString("en-IN")} total minutes`}
          />
        </div>

        {/* BODY */}

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          {/* WORK RECORDS */}

          <section className="min-w-0 overflow-hidden rounded-3xl bg-white shadow-lg shadow-slate-900/5 ring-1 ring-slate-900/5">
            <div className="border-b border-slate-100 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Work Records
                  </h2>

                  <p className="text-sm text-slate-500">
                    Every job done for this farmer, newest first
                  </p>
                </div>

                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {filteredWorks.length} record
                  {filteredWorks.length === 1 ? "" : "s"}
                </span>
              </div>

              {/* DATE FILTER */}

              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-slate-50 p-2">
                <div className="flex min-w-0 items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-emerald-400">
                  <Calendar
                    size={14}
                    className="shrink-0 text-slate-400"
                  />

                  <input
                    type="date"
                    name="startDate"
                    value={filters.startDate}
                    onChange={handleFilterChange}
                    aria-label="Start date"
                    className="w-full min-w-0 bg-transparent text-sm text-slate-700 outline-none"
                  />
                </div>

                <span className="text-xs font-medium text-slate-400">
                  to
                </span>

                <div className="flex min-w-0 items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-emerald-400">
                  <Calendar
                    size={14}
                    className="shrink-0 text-slate-400"
                  />

                  <input
                    type="date"
                    name="endDate"
                    value={filters.endDate}
                    onChange={handleFilterChange}
                    min={filters.startDate || undefined}
                    aria-label="End date"
                    className="w-full min-w-0 bg-transparent text-sm text-slate-700 outline-none"
                  />
                </div>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                  >
                    <X size={14} />
                    Clear
                  </button>
                )}
              </div>

              {/* FILTERED WORK TIME */}

              {hasFilters && (
                <div className="mt-4 flex items-center justify-between rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-white p-2.5 text-emerald-600">
                      <Timer size={18} />
                    </div>

                    <div>
                      <p className="text-xs font-medium text-emerald-700">
                        Work Time in Selected Period
                      </p>

                      <p className="text-lg font-bold text-emerald-900">
                        {formatWorkTime(filteredTotalMinutes)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-emerald-600">
                      Total Minutes
                    </p>

                    <p className="font-bold text-emerald-800">
                      {filteredTotalMinutes.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* WORK ROWS */}

            <div className="divide-y divide-slate-100">
              {filteredWorks.length ? (
                filteredWorks.map((work, index) => {
                  const {
                    total: workTotal,
                    advance: workAdvance,
                    directPaid,
                    settled,
                    due: workDue,
                  } = getWorkAmounts(work);

                  const workPercent =
                    workTotal > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (settled / workTotal) * 100
                          )
                        )
                      : 0;

                  const isPaid = workDue <= 0;

                  return (
                    <div
                      key={work._id || index}
                      className="relative flex flex-col gap-4 p-5 pl-6 transition hover:bg-emerald-50/40 sm:p-6 sm:pl-7 lg:flex-row lg:items-center"
                    >
                      {/* STATUS STRIPE */}

                      <span
                        className={`absolute inset-y-0 left-0 w-1.5 ${
                          isPaid
                            ? "bg-emerald-500"
                            : "bg-amber-400"
                        }`}
                      />

                      {/* LEFT: WORK INFO */}

                      <div className="flex min-w-0 flex-1 gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                          <ClipboardList size={20} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="break-words text-base font-bold text-slate-900">
                              {work.workType || work.type || "Work"}
                            </h3>

                            <Badge
                              status={
                                work.paymentStatus ||
                                (isPaid
                                  ? "Paid"
                                  : settled > 0
                                    ? "Partial"
                                    : "Due")
                              }
                            />
                          </div>

                          <p className="mt-0.5 text-sm text-slate-500">
                            {work.fieldName || "Field not specified"}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <Calendar size={12} />
                              {formatDate(work.date)}
                            </span>

                            <span className="inline-flex items-center gap-1">
                              <Clock size={12} />
                              {formatWorkTime(work.totalMinutes)}
                            </span>

                            <span className="inline-flex items-center gap-1">
                              <User size={12} />
                              {work.status || "-"}
                            </span>

                            <span>
                              {formatCurrency(work.ratePerHour)}/hr
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* MIDDLE: FINANCIAL DETAILS */}

                      <div className="w-full lg:w-64 lg:shrink-0">
                        <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                          <div>
                            <p className="text-slate-400">
                              Total
                            </p>

                            <p className="font-bold text-slate-900">
                              {formatCurrency(workTotal)}
                            </p>
                          </div>

                          <div>
                            <p className="text-slate-400">
                              Direct paid
                            </p>

                            <p className="font-semibold text-blue-700">
                              {formatCurrency(directPaid)}
                            </p>
                          </div>

                          <div>
                            <p className="text-slate-400">
                              Advance adjusted
                            </p>

                            <p className="font-semibold text-emerald-700">
                              {formatCurrency(workAdvance)}
                            </p>
                          </div>

                          <div>
                            <p className="text-slate-400">
                              Remaining due
                            </p>

                            <p
                              className={`font-semibold ${
                                workDue > 0
                                  ? "text-rose-600"
                                  : "text-emerald-600"
                              }`}
                            >
                              {formatCurrency(workDue)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isPaid
                                ? "bg-emerald-500"
                                : "bg-amber-400"
                            }`}
                            style={{
                              width: `${workPercent}%`,
                            }}
                          />
                        </div>

                        <p
                          className={`mt-1.5 text-xs font-semibold ${
                            isPaid
                              ? "text-emerald-600"
                              : "text-rose-600"
                          }`}
                        >
                          {isPaid
                            ? "Fully settled"
                            : `${formatCurrency(workDue)} remaining`}
                        </p>
                      </div>

                      {/* RIGHT: ACTION */}

                      <div className="w-full lg:w-28 lg:shrink-0">
                        {isPaid ? (
                          <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-600">
                            <CheckCircle2 size={14} />
                            Settled
                          </div>
                        ) : (
                          <button
                            onClick={() => handlePayClick(work)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.97]"
                          >
                            <CreditCard size={14} />
                            Pay Now
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-12 text-center">
                  <FileText className="mx-auto h-10 w-10 text-slate-300" />

                  <p className="mt-3 text-sm font-semibold text-slate-600">
                    No work records found
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {hasFilters
                      ? "Try changing the date range."
                      : "No work has been recorded for this farmer yet."}
                  </p>

                  {hasFilters && (
                    <button
                      onClick={clearFilters}
                      className="mt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                      Clear date filters
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* SIDEBAR */}

          <aside className="space-y-6 lg:sticky lg:top-6">
            {/* TOTAL WORK TIME OVERVIEW */}

            <div className="rounded-3xl bg-gradient-to-br from-orange-500 to-amber-400 p-6 text-white shadow-lg shadow-orange-500/20">
              <div className="flex items-center gap-2 text-sm font-semibold text-orange-50">
                <Clock size={17} />
                Total Work Time
              </div>

              <p className="mt-3 text-4xl font-extrabold tabular-nums">
                {formattedTotalWorkTime}
              </p>

              <p className="mt-1 text-sm text-orange-50">
                {totalWorkMinutes.toLocaleString("en-IN")} total minutes
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
                  <p className="text-xs text-orange-50">
                    Total Hours
                  </p>

                  <p className="mt-1 text-2xl font-bold">
                    {totalWorkHours}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
                  <p className="text-xs text-orange-50">
                    Remaining Minutes
                  </p>

                  <p className="mt-1 text-2xl font-bold">
                    {remainingWorkMinutes}
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-white/20 pt-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-orange-50">
                    Average per work
                  </span>

                  <span className="font-bold">
                    {totalWorks > 0
                      ? formatWorkTime(
                          Math.round(
                            totalWorkMinutes / totalWorks
                          )
                        )
                      : "0m"}
                  </span>
                </div>
              </div>
            </div>

            {/* PAYMENT OVERVIEW */}

            <div className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-900/5 ring-1 ring-slate-900/5">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">
                Payment Overview
              </h3>

              <div className="mt-4 flex justify-center">
                <Donut percent={paidPercent} />
              </div>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500" />
                    Direct paid
                  </dt>

                  <dd className="font-semibold tabular-nums text-slate-900">
                    {formatCurrency(directPaidAmount)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
                    Advance adjusted
                  </dt>

                  <dd className="font-semibold tabular-nums text-emerald-700">
                    {formatCurrency(totalAdvanceApplied)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-400" />
                    Due
                  </dt>

                  <dd className="font-semibold tabular-nums text-rose-600">
                    {formatCurrency(dueAmount)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <dt className="text-slate-500">
                    Total settled
                  </dt>

                  <dd className="font-bold tabular-nums text-slate-900">
                    {formatCurrency(settledAmount)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">
                    Total billed
                  </dt>

                  <dd className="font-bold tabular-nums text-slate-900">
                    {formatCurrency(billedAmount)}
                  </dd>
                </div>
              </dl>

              {dueAmount > 0 && (
                <button
                  onClick={handleRecordPayment}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700"
                >
                  <CreditCard size={16} />
                  Settle Due Amount
                </button>
              )}

              {payableDue > 0 && (
                <button
                  type="button"
                  onClick={() => setPayAllOpen(true)}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-100"
                >
                  <Wallet size={16} />
                  Pay all {dueWorks.length} works at once
                </button>
              )}
            </div>

            {/* ADVANCE BALANCE */}

            <div className="rounded-3xl bg-gradient-to-br from-amber-400 to-orange-400 p-6 text-white shadow-lg shadow-amber-500/20">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-50">
                <Wallet size={16} />
                Advance Balance
              </div>

              <p className="mt-2 text-3xl font-extrabold tabular-nums">
                {formatCurrency(advanceAmount)}
              </p>

              <p className="mt-1 text-xs text-amber-50/90">
                {advanceAmount > 0
                  ? "Bacha hua — aage ke kaam me adjust hoga"
                  : "Abhi koi advance bacha nahi hai"}
              </p>

              {advanceHistory?.summary && (
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  {[
                    ["Diya", advanceHistory.summary.totalReceived],
                    ["Use hua", advanceHistory.summary.totalUsed],
                    ["Bacha", advanceHistory.summary.balance],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-white/20 px-2 py-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-50">
                        {label}
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold tabular-nums">
                        {formatCurrency(value)}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {advanceHistory?.lots?.length > 0 && (
                <div className="mt-3">
                  <ul className="space-y-1.5">
                    {(showAllLots ? advanceHistory.lots : advanceHistory.lots.slice(0, 3)).map(
                      (lot) => (
                        <li
                          key={lot._id}
                          className="rounded-xl bg-white/15 px-3 py-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold">
                              {formatDate(lot.date)}
                              {lot.sourceType === "OPENING" ? " · Opening" : ""}
                            </span>
                            <span className="font-extrabold tabular-nums">
                              {formatCurrency(lot.given)}
                            </span>
                          </div>
                          <div className="mt-1 flex justify-between text-[11px] text-amber-50/90">
                            <span>Use {formatCurrency(lot.used)}</span>
                            <span>Bacha {formatCurrency(lot.remaining)}</span>
                          </div>
                        </li>
                      )
                    )}
                  </ul>

                  {advanceHistory.lots.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setShowAllLots((v) => !v)}
                      className="mt-2 w-full text-center text-[11px] font-bold text-white/90 underline-offset-2 hover:underline"
                    >
                      {showAllLots
                        ? "Kam dikhao"
                        : `Saare ${advanceHistory.lots.length} jama dikhao`}
                    </button>
                  )}
                </div>
              )}

              <div className="mt-4 border-t border-white/20 pt-3">
                <div className="flex items-center justify-between gap-3 text-xs text-amber-50">
                  <span>Already adjusted in works</span>

                  <span className="font-bold">
                    {formatCurrency(totalAdvanceApplied)}
                  </span>
                </div>
              </div>

              {isOwner && (
                <button
                  type="button"
                  onClick={checkLedger}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white/20 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/30"
                >
                  <Wrench size={14} />
                  Check / fix advance ledger
                </button>
              )}
            </div>

            {/* CONTACT + NOTES */}

            <div className="rounded-3xl bg-white p-6 shadow-lg shadow-slate-900/5 ring-1 ring-slate-900/5">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-400">
                Contact
              </h3>

              <div className="mt-4 space-y-3">
                <SideRow icon={Phone}>
                  {farmer.phone || "-"}
                </SideRow>

                <SideRow icon={MapPin}>
                  {farmer.village || "-"}
                </SideRow>
              </div>

              {farmer.notes && (
                <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                  <div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                    <FileText
                      size={13}
                      className="text-emerald-600"
                    />
                    Notes
                  </div>

                  <p className="whitespace-pre-wrap break-words text-sm text-slate-600">
                    {farmer.notes}
                  </p>
                </div>
              )}
            </div>

            {/* DRIVER */}

            <div className="rounded-3xl border border-dashed border-slate-200 bg-white/60 p-6 text-center">
              <Truck className="mx-auto h-7 w-7 text-slate-300" />

              <p className="mt-2 text-sm font-semibold text-slate-600">
                Assigned driver unavailable
              </p>

              <p className="mt-1 text-xs text-slate-400">
                A valid driver ID is required to show driver details.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* PAY ALL DUES DIALOG */}

      {payAllOpen && dueWorks.length > 0 && (
        <PayAllDialog
          farmer={farmer}
          dueWorks={dueWorks}
          onClose={() => setPayAllOpen(false)}
          onDone={(message) => {
            toast.success(message);
            setPayAllOpen(false);
            fetchDetails();
            fetchAdvanceHistory();
          }}
        />
      )}

      {/* LEDGER CHECK / REPAIR MODAL */}

      {ledger.open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeLedger();
          }}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-extrabold text-slate-900">
                Advance ledger check
              </h3>

              <button
                type="button"
                onClick={closeLedger}
                disabled={ledger.applying}
                aria-label="Close"
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-40"
              >
                <X size={18} />
              </button>
            </div>

            {ledger.loading || !ledger.data ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
                <Loader2 size={18} className="animate-spin" />
                Checking ledger...
              </div>
            ) : ledger.data.inSync ? (
              <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">
                <p className="flex items-center gap-2 font-bold">
                  <CheckCircle2 size={16} />
                  Ledger is in sync
                </p>
                <p className="mt-1 text-xs">
                  Farmer balance {formatCurrency(ledger.data.farmerBalance)} aur
                  advance lots barabar hain. Kuch fix karne ki zaroorat nahi.
                </p>
              </div>
            ) : (
              <>
                <dl className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Farmer advance balance</dt>
                    <dd className="font-bold tabular-nums text-slate-900">
                      {formatCurrency(ledger.data.farmerBalance)}
                    </dd>
                  </div>

                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Advance lots total</dt>
                    <dd className="font-bold tabular-nums text-slate-900">
                      {formatCurrency(ledger.data.lotsBalance)}
                    </dd>
                  </div>

                  <div className="flex justify-between gap-3 border-t border-slate-200 pt-2">
                    <dt className="text-slate-500">Difference</dt>
                    <dd className="font-bold tabular-nums text-rose-600">
                      {formatCurrency(Math.abs(ledger.data.difference || 0))}
                    </dd>
                  </div>
                </dl>

                <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 ring-1 ring-amber-200">
                  {ledger.data.plan?.action === "CREATE_OPENING_LOT"
                    ? `Fix: ${formatCurrency(ledger.data.plan.amount)} ka opening lot banega, taaki lots farmer balance ke barabar ho jayein.`
                    : `Fix: sabse naye lots se ${formatCurrency(ledger.data.plan?.amount)} ghataya jayega, taaki lots farmer balance ke barabar ho jayein.`}{" "}
                  Farmer ka balance nahi badlega.
                </p>

                <div className="mt-5 flex gap-3">
                  <button
                    type="button"
                    onClick={closeLedger}
                    disabled={ledger.applying}
                    className="flex-1 rounded-2xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-200 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={applyLedgerRepair}
                    disabled={ledger.applying}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {ledger.applying && (
                      <Loader2 size={15} className="animate-spin" />
                    )}
                    {ledger.applying ? "Fixing..." : "Fix now"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
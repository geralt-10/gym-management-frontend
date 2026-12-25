import { useEffect, useState } from "react";
import { membersApi, reportsApi } from "../services/api";

const PLAN_OPTIONS = [
  { key: "monthly", label: "2k monthly", durationInDays: 30, price: 2000 },
  { key: "quarterly", label: "5k - 3 month", durationInDays: 90, price: 5000 },
  { key: "yearly", label: "10k yearly", durationInDays: 365, price: 10000 },
];

const INITIAL_FORM = {
  fullName: "",
  phone: "",
  email: "",
  planKey: "monthly",
  startDate: new Date().toISOString().slice(0, 10),
};

const resolveMemberPlan = (m) => {
  const byKey = PLAN_OPTIONS.find((p) => p.key === m.planKey);
  const rawAmount =
    m.amountPaid ?? m.plan?.price ?? m.price ?? m.fee ?? byKey?.price ?? 2000;
  const amount = Number(rawAmount) || 2000;

  const byPrice = PLAN_OPTIONS.find((p) => p.price === amount);
  const matched = byKey || byPrice || PLAN_OPTIONS[0];

  return {
    key: matched.key,
    label: m.planLabel || m.plan?.name || m.planName || matched.label,
    amount,
    durationInDays:
      Number(m.plan?.durationDays || m.durationInDays) || matched.durationInDays,
  };
};

const getExpiryDateObj = (m, plan) => {
  if (m.expiryDate) {
    const d = new Date(m.expiryDate);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const base = m.startDate ? new Date(m.startDate) : new Date();
  if (Number.isNaN(base.getTime())) return null;
  const exp = new Date(base);
  exp.setDate(exp.getDate() + plan.durationInDays);
  return exp;
};

const getWhatsAppReminder = (m) => {
  const plan = resolveMemberPlan(m);
  const expiry = getExpiryDateObj(m, plan);

  const digits = String(m.phone || "").replace(/\D/g, "");
  const phoneWithCode =
    digits.length === 10 ? `91${digits}` : digits || "910000000000";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let daysLeft = null;
  let formattedExpiry = "—";

  if (expiry) {
    const expDay = new Date(expiry);
    expDay.setHours(0, 0, 0, 0);
    daysLeft = Math.ceil((expDay - today) / (1000 * 60 * 60 * 24));
    formattedExpiry = expiry.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const name = m.name || m.fullName || "Member";
  const amountText = `₹${plan.amount.toLocaleString("en-IN")}`;

  let text = "";
  if (daysLeft === null) {
    text = `Hi ${name}, aapka ${amountText} (${plan.label}) gym plan active hai. Renewal ya details ke liye gym desk pe contact karein.`;
  } else if (daysLeft < 0) {
    text = `Hi ${name}, aapka ${amountText} (${plan.label}) gym plan ${formattedExpiry} ko expire ho chuka hai (${Math.abs(
      daysLeft
    )} din overdue). Please renew karwa lein.`;
  } else if (daysLeft === 0) {
    text = `Hi ${name}, aapka ${amountText} (${plan.label}) gym plan aaj (${formattedExpiry}) expire ho raha hai. Renewal ke liye contact karein.`;
  } else if (daysLeft <= 3) {
    text = `Hi ${name}, aapka ${amountText} (${plan.label}) gym plan sirf ${daysLeft} din baad (${formattedExpiry}) expire ho raha hai. Time se renew karwa lein.`;
  } else {
    text = `Hi ${name}, aapka ${amountText} (${plan.label}) gym plan ${formattedExpiry} tak valid hai (${daysLeft} din bache hain).`;
  }

  return {
    url: `https://wa.me/${phoneWithCode}?text=${encodeURIComponent(text)}`,
    daysLeft,
    isThreeDayAlert: daysLeft !== null && daysLeft >= 0 && daysLeft <= 3,
    isOverdue: daysLeft !== null && daysLeft < 0,
    amount: plan.amount,
  };
};

export default function Members() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [exporting, setExporting] = useState(false);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const loadMembers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await membersApi.list();
      setMembers(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(err.message || "Members load nahi ho paye.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  useEffect(() => {
    if (!isAddOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) setIsAddOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAddOpen, submitting]);

  const getFeeStatus = (m) => (m.status === "active" ? "Paid" : "Due");
  const getMemberName = (m) => m.name || m.fullName || "Unnamed";
  const getPlanName = (m) => {
    const plan = resolveMemberPlan(m);
    return `${plan.label} • ₹${plan.amount.toLocaleString("en-IN")}`;
  };

  const formatDate = (val) => {
    if (!val) return "—";
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleDateString("en-IN");
  };

  const openAddModal = () => {
    setFormError("");
    setForm({
      ...INITIAL_FORM,
      startDate: new Date().toISOString().slice(0, 10),
    });
    setIsAddOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    setFormError("");

    const name = form.fullName.trim();
    const phone = form.phone.trim();
    const selectedPlan =
      PLAN_OPTIONS.find((p) => p.key === form.planKey) || PLAN_OPTIONS[0];

    if (!name || !phone) {
      setFormError("Full name aur phone number required hain.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await membersApi.create({
        name,
        fullName: name,
        phone,
        email: form.email.trim() || undefined,
        planKey: selectedPlan.key,
        amountPaid: selectedPlan.price,
        startDate: form.startDate || undefined,
      });

      const created = res?.data;
      if (created?._id) {
        setMembers((prev) => [created, ...prev]);
      } else {
        await loadMembers();
      }

      setIsAddOpen(false);
      setForm(INITIAL_FORM);
    } catch (err) {
      setFormError(err.message || "Member save nahi ho paya.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFeeStatus = async (member) => {
    const nextStatus = member.status === "active" ? "expired" : "active";
    setBusyId(member._id);
    setError("");
    try {
      const res = await membersApi.update(member._id, { status: nextStatus });
      const updated = res?.data;
      setMembers((prev) =>
        prev.map((m) =>
          m._id === member._id ? updated || { ...m, status: nextStatus } : m
        )
      );
    } catch (err) {
      setError(err.message || "Status update nahi ho paya.");
    } finally {
      setBusyId("");
    }
  };

  const handleDeleteMember = async (member) => {
    const name = getMemberName(member);
    const ok = window.confirm(
      `${name} ko delete karna hai? Yeh action undo nahi hoga.`
    );
    if (!ok) return;

    setDeletingId(member._id);
    setError("");
    try {
      await membersApi.delete(member._id);
      setMembers((prev) => prev.filter((m) => m._id !== member._id));
    } catch (err) {
      setError(err.message || "Member delete nahi ho paya.");
    } finally {
      setDeletingId("");
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    setError("");
    try {
      const blob = await reportsApi.downloadMembersCsv();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "gym-members.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "CSV export fail ho gaya.");
    } finally {
      setExporting(false);
    }
  };

  const filteredMembers = members.filter((m) => {
    const name = getMemberName(m).toLowerCase();
    const phone = String(m.phone || "");
    const feeStatus = getFeeStatus(m);
    const status = String(m.status || "").toLowerCase();
    const wa = getWhatsAppReminder(m);

    const matchesSearch =
      name.includes(search.toLowerCase()) || phone.includes(search);

    if (!matchesSearch) return false;
    if (filter === "All") return true;
    if (filter === "3-Day Alert") return wa.isThreeDayAlert;
    return (
      feeStatus.toLowerCase() === filter.toLowerCase() ||
      status === filter.toLowerCase()
    );
  });

  const dueCount = members.filter((m) => getFeeStatus(m) === "Due").length;
  const alertCount = members.filter(
    (m) => getWhatsAppReminder(m).isThreeDayAlert
  ).length;

  return (
    <div className="space-y-5 text-purple-50">
      {/* Header + Controls */}
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="bg-gradient-to-r from-purple-200 via-fuchsia-200 to-pink-200 bg-clip-text text-xl font-bold tracking-wider text-transparent uppercase sm:text-2xl">
            Members Roster
          </h2>
          <p className="mt-0.5 text-xs tracking-wide text-purple-300/75 sm:text-sm">
            {members.length} active records • {dueCount} fee due • {alertCount}{" "}
            expiring ≤3d • db synced
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or phone..."
            className="w-full rounded-xl border border-purple-500/35 bg-[#120b24]/90 px-4 py-2 text-sm text-white placeholder-purple-300/45 shadow-[0_0_16px_rgba(168,85,247,0.12)] focus:border-fuchsia-400 focus:outline-none sm:w-56"
          />

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
            <button
              type="button"
              onClick={openAddModal}
              className="cyber-btn-primary rounded-xl border border-fuchsia-300/40 px-4 py-2 text-xs font-semibold tracking-wide text-white transition"
            >
              + Add Member
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={handleExportCsv}
              className="rounded-xl border border-purple-400/35 bg-[#170f2e] px-4 py-2 text-xs font-semibold tracking-wide text-purple-100 transition hover:border-cyan-400/60 hover:text-cyan-200 disabled:opacity-60"
            >
              {exporting ? "Exporting..." : "Export CSV"}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-sm text-rose-200 shadow-[0_0_18px_rgba(244,63,94,0.2)]">
          {error}
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {["All", "3-Day Alert", "Active", "Paid", "Due", "Expired"].map(
          (tab) => {
            const isSelected = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold tracking-wide transition ${
                  isSelected
                    ? "cyber-btn-primary border border-fuchsia-300/50 text-white"
                    : "border border-purple-500/25 bg-[#120b24]/80 text-purple-200/75 hover:border-fuchsia-400/45 hover:text-white"
                }`}
              >
                {tab === "3-Day Alert" ? `3-Day Alert (${alertCount})` : tab}
              </button>
            );
          }
        )}
      </div>

      {/* Neon Roster Cards Grid */}
      {loading ? (
        <div className="cyber-card rounded-2xl py-10 text-center text-sm text-purple-200/80">
          Loading members...
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="cyber-card rounded-2xl py-10 text-center text-sm text-purple-300/70">
          Koi member match nahi hua.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filteredMembers.map((m) => {
            const feeStatus = getFeeStatus(m);
            const isBusy = busyId === m._id;
            const isDeleting = deletingId === m._id;
            const wa = getWhatsAppReminder(m);

            return (
              <div
                key={m._id}
                className="cyber-card flex flex-col justify-between gap-4 rounded-2xl p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-white sm:text-lg">
                      {getMemberName(m)}
                    </h3>
                    <p className="mt-0.5 text-xs text-purple-300/75 sm:text-sm">
                      {m.phone}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase ${
                      feeStatus === "Paid"
                        ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.2)]"
                        : "border-rose-400/50 bg-rose-500/15 text-rose-300 shadow-[0_0_12px_rgba(251,113,133,0.22)]"
                    }`}
                  >
                    [ {feeStatus} ]
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-y border-purple-500/20 py-2.5 text-xs">
                  <span className="rounded-lg border border-fuchsia-400/35 bg-fuchsia-500/10 px-2.5 py-1 font-medium text-fuchsia-200">
                    {getPlanName(m)}
                  </span>
                  <span className="text-purple-200/75">
                    EXP:{" "}
                    <strong className="font-semibold text-cyan-200">
                      {formatDate(m.expiryDate)}
                    </strong>
                    {wa.daysLeft !== null && (
                      <span className="ml-1.5 text-purple-300/80">
                        (
                        {wa.daysLeft < 0
                          ? `${Math.abs(wa.daysLeft)}d overdue`
                          : `${wa.daysLeft}d left`}
                        )
                      </span>
                    )}
                  </span>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
                  <a
                    href={wa.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex w-full items-center justify-center rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:w-auto ${
                      wa.isThreeDayAlert
                        ? "border-emerald-300/60 bg-emerald-600 text-white shadow-[0_0_14px_rgba(16,185,129,0.35)] hover:bg-emerald-500"
                        : wa.isOverdue
                        ? "border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
                        : "border-emerald-500/35 bg-[#12221c] text-emerald-300 hover:border-emerald-400/60"
                    }`}
                  >
                    WhatsApp ₹{wa.amount.toLocaleString("en-IN")}
                  </a>

                  <button
                    type="button"
                    disabled={isBusy || isDeleting}
                    onClick={() => toggleFeeStatus(m)}
                    className="w-full rounded-xl border border-purple-400/35 bg-[#1b1136] px-3.5 py-2 text-xs font-semibold text-purple-100 transition hover:border-fuchsia-400/60 hover:bg-fuchsia-950/50 disabled:opacity-50 sm:w-auto"
                  >
                    {isBusy
                      ? "Saving..."
                      : feeStatus === "Paid"
                      ? "Mark Due"
                      : "Mark Paid"}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy || isDeleting}
                    onClick={() => handleDeleteMember(m)}
                    className="w-full rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/25 disabled:opacity-50 sm:w-auto"
                  >
                    {isDeleting ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Member Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-4"
          onClick={() => !submitting && setIsAddOpen(false)}
        >
          <div
            className="cyber-card max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl p-5 text-white sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold tracking-wide text-fuchsia-100">
                  Add New Member
                </h3>
                <p className="text-xs text-purple-300/75">
                  Member details MongoDB mein save hongi.
                </p>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setIsAddOpen(false)}
                className="rounded-lg border border-purple-500/35 bg-[#191030] px-2.5 py-1 text-xs text-purple-200 hover:border-fuchsia-400 hover:text-white"
              >
                ESC
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2 text-xs text-rose-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateMember} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-purple-200/80">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleFormChange}
                    placeholder="e.g. Vansh Kumar"
                    className="w-full rounded-xl border border-purple-500/35 bg-[#120b24] px-3.5 py-2 text-sm text-white placeholder-purple-300/40 focus:border-fuchsia-400 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-purple-200/80">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleFormChange}
                    placeholder="e.g. 6395524011"
                    className="w-full rounded-xl border border-purple-500/35 bg-[#120b24] px-3.5 py-2 text-sm text-white placeholder-purple-300/40 focus:border-fuchsia-400 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-purple-200/80">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleFormChange}
                    placeholder="vansh@example.com"
                    className="w-full rounded-xl border border-purple-500/35 bg-[#120b24] px-3.5 py-2 text-sm text-white placeholder-purple-300/40 focus:border-fuchsia-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-purple-200/80">
                    Plan *
                  </label>
                  <select
                    name="planKey"
                    value={form.planKey}
                    onChange={handleFormChange}
                    className="w-full rounded-xl border border-purple-500/35 bg-[#120b24] px-3.5 py-2 text-sm text-white focus:border-fuchsia-400 focus:outline-none"
                  >
                    {PLAN_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-purple-200/80">
                  Start Date
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleFormChange}
                  className="w-full rounded-xl border border-purple-500/35 bg-[#120b24] px-3 py-2 text-sm text-white focus:border-fuchsia-400 focus:outline-none"
                />
              </div>

              <div className="mt-6 flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setIsAddOpen(false)}
                  className="rounded-xl border border-purple-500/30 bg-[#150d29] px-4 py-2 text-xs font-medium text-purple-200 hover:border-purple-400/60 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="cyber-btn-primary rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {submitting ? "Saving..." : "Save Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
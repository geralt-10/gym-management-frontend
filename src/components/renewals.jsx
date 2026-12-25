import { useEffect, useState } from "react";
import { membersApi, paymentsApi, plansApi } from "../services/api";

export default function Renewals() {
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [expRes, planRes] = await Promise.all([
        membersApi.expiring(7),
        plansApi.list(true),
      ]);
      const expList = Array.isArray(expRes?.data) ? expRes.data : [];
      const planList = Array.isArray(planRes?.data) ? planRes.data : [];
      setMembers(expList);
      setPlans(planList);

      if (planList[0]?._id) {
        const defaults = {};
        expList.forEach((m) => {
          defaults[m._id] = m.plan?._id || planList[0]._id;
        });
        setSelectedPlan(defaults);
      }
    } catch (err) {
      setError(err.message || "Renewals load nahi ho paye.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRenew = async (member) => {
    const planId = selectedPlan[member._id] || member.plan?._id || plans[0]?._id;
    const planObj = plans.find((p) => p._id === planId);
    if (!planId) return;

    setBusyId(member._id);
    setError("");
    setMsg("");
    try {
      await paymentsApi.create({
        memberId: member._id,
        planId,
        amount: planObj?.price,
        method: "cash",
      });
      setMsg(`${member.fullName || member.name} ka plan renew ho gaya.`);
      await loadData();
    } catch (err) {
      setError(err.message || "Renewal fail ho gaya.");
    } finally {
      setBusyId("");
    }
  };

  if (loading) return <p className="text-sm text-zinc-400">Loading renewals...</p>;

  return (
    <div className="space-y-4 text-white">
      <h2 className="text-2xl font-semibold">Renewals (Next 7 Days)</h2>
      {error && <p className="text-sm text-red-400">{error}</p>}
      {msg && <p className="text-sm text-emerald-400">{msg}</p>}

      <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950/80">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-800 text-xs text-zinc-400">
            <tr>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Expiry</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {members.map((m) => (
              <tr key={m._id}>
                <td className="px-4 py-3">{m.fullName || m.name}</td>
                <td className="px-4 py-3 text-zinc-400">
                  {m.expiryDate ? new Date(m.expiryDate).toLocaleDateString("en-IN") : "—"}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={selectedPlan[m._id] || ""}
                    onChange={(e) =>
                      setSelectedPlan((p) => ({ ...p, [m._id]: e.target.value }))
                    }
                    className="rounded-lg bg-zinc-900 border border-zinc-700 px-2 py-1 text-xs"
                  >
                    {plans.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} (₹{p.price})
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    disabled={busyId === m._id}
                    onClick={() => handleRenew(m)}
                    className="rounded-lg bg-white text-black px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
                  >
                    {busyId === m._id ? "Renewing..." : "Renew"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {members.length === 0 && (
          <p className="py-6 text-center text-sm text-zinc-500">
            Koi expiring member nahi hai.
          </p>
        )}
      </div>
    </div>
  );
}
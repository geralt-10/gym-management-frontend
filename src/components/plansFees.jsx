import { useEffect, useState } from "react";
import { plansApi } from "../services/api";

export default function PlansFees() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPlans() {
      setLoading(true);
      setError("");
      try {
        const res = await plansApi.list();
        const list = Array.isArray(res?.data) ? res.data : [];
        if (active) setPlans(list);
      } catch (err) {
        if (active) setError(err.message || "Plans load nahi ho paye.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPlans();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="rounded-xl border border-zinc-800/90 bg-zinc-950/65 p-5 text-sm text-zinc-400">
        Loading plans...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">
        {error}
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-800/90 bg-zinc-950/65 p-5 text-sm text-zinc-400">
        Abhi koi plan nahi mila.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((plan) => {
          const duration = plan.durationDays ?? plan.durationInDays ?? 0;
          const price = Number(plan.price ?? 0);

          return (
            <div
              key={plan._id}
              className="rounded-xl border border-zinc-800/90 bg-zinc-950/65 backdrop-blur-[2px] p-5 flex flex-col justify-between gap-5"
            >
              <div>
                <p className="text-xs text-zinc-400 uppercase tracking-wider">
                  {duration} Days
                </p>
                <h3 className="text-lg font-semibold text-white mt-1">
                  {plan.name}
                </h3>
              </div>
              <div className="flex items-end justify-between border-t border-zinc-800/70 pt-4">
                <span className="text-xs text-zinc-400">Membership Fee</span>
                <span className="text-2xl font-bold text-white">
                  ₹{price.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { reportsApi } from "../services/api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    reportsApi
      .summary()
      .then((res) => {
        if (active) setStats(res?.data || {});
      })
      .catch((err) => {
        if (active) setError(err.message || "Summary load nahi hui.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <p className="text-sm text-zinc-400">Loading dashboard...</p>;
  if (error) return <p className="text-sm text-red-400">{error}</p>;

  const cards = [
    ["Total Members", stats?.totalMembers ?? 0],
    ["Active Members", stats?.activeMembers ?? 0],
    ["Expiring (7d)", stats?.expiringSoon ?? 0],
    ["Today Check-ins", stats?.todayCheckIns ?? 0],
    ["Revenue", `₹${Number(stats?.totalRevenue ?? 0).toLocaleString("en-IN")}`],
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-white">
      {cards.map(([label, value]) => (
        <div
          key={label}
          className="rounded-xl border border-zinc-800 bg-zinc-950/75 p-4"
        >
          <p className="text-xs text-zinc-400">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
        </div>
      ))}
    </div>
  );
}
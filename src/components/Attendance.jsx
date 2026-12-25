import { useEffect, useState } from "react";
import { attendanceApi, membersApi } from "../services/api";

export default function Attendance() {
  const [logs, setLogs] = useState([]);
  const [members, setMembers] = useState([]);
  const [memberId, setMemberId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [logRes, memRes] = await Promise.all([
        attendanceApi.logs(),
        membersApi.list(),
      ]);
      const logList = Array.isArray(logRes?.data) ? logRes.data : [];
      const memList = Array.isArray(memRes?.data) ? memRes.data : [];
      setLogs(logList);
      setMembers(memList);
      if (!memberId && memList[0]?._id) setMemberId(memList[0]._id);
    } catch (err) {
      setError(err.message || "Attendance load nahi ho payi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCheckIn = async (e) => {
    e.preventDefault();
    if (!memberId) return;
    setError("");
    try {
      await attendanceApi.checkIn(memberId);
      await loadAll();
    } catch (err) {
      setError(err.message || "Check-in fail ho gaya.");
    }
  };

  const handleCheckOut = async (id) => {
    setError("");
    try {
      await attendanceApi.checkOut(id);
      await loadAll();
    } catch (err) {
      setError(err.message || "Check-out fail ho gaya.");
    }
  };

  return (
    <div className="space-y-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Attendance</h2>
        <form onSubmit={handleCheckIn} className="flex gap-2">
          <select
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
            className="rounded-xl bg-zinc-900 border border-zinc-700 px-3 py-2 text-sm"
          >
            {members.map((m) => (
              <option key={m._id} value={m._id}>
                {m.fullName || m.name} ({m.phone})
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-white text-black px-4 py-2 text-xs font-semibold"
          >
            Check In
          </button>
        </form>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {loading ? (
        <p className="text-sm text-zinc-400">Loading attendance...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950/80">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-800 text-xs text-zinc-400">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Check In</th>
                <th className="px-4 py-3">Check Out</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {logs.map((row) => (
                <tr key={row._id}>
                  <td className="px-4 py-3">
                    {row.member?.fullName || row.member?.name || "Member"}
                  </td>
                  <td className="px-4 py-3 text-zinc-400">
                    {new Date(row.checkIn).toLocaleTimeString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-zinc-400">
                    {row.checkOut
                      ? new Date(row.checkOut).toLocaleTimeString("en-IN")
                      : "Inside"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!row.checkOut && (
                      <button
                        type="button"
                        onClick={() => handleCheckOut(row._id)}
                        className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs"
                      >
                        Check Out
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
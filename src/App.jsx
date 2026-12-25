import { useEffect, useState } from "react";
import SnowEffect from "./components/snowEffect";
import Sidebar from "./components/sideBar";
import Topbar from "./components/topBar";
import Members from "./components/members";
import Dashboard from "./components/dashBoard";
import Renewals from "./components/renewals";
import Attendance from "./components/Attendance";
import PlansFees from "./components/plansFees";
import Login from "./components/Login";
import { getToken, setToken } from "./services/api";

export default function App() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(getToken())
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem("gym_os_admin_auth");
    setIsAuthenticated(false);
    setActiveTab("Dashboard");
    setMobileMenuOpen(false);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#07050f] text-purple-50">
      <SnowEffect />

      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_12%_12%,rgba(168,85,247,0.16),transparent_42%),radial-gradient(circle_at_88%_18%,rgba(236,72,153,0.12),transparent_38%)]" />

      {!isAuthenticated ? (
        <div className="relative z-10 min-h-screen">
          <Login onLoginSuccess={() => setIsAuthenticated(true)} />
        </div>
      ) : (
        <div className="relative z-10 flex min-h-screen">
          <aside className="hidden w-64 shrink-0 border-r border-purple-500/20 bg-[#0d081a]/90 backdrop-blur-xl md:block">
            <Sidebar
              activeTab={activeTab}
              setActiveTab={handleTabChange}
              onLogout={handleLogout}
            />
          </aside>

          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden">
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/75 backdrop-blur-xs"
              />
              <aside className="relative z-10 h-full w-72 max-w-[82vw] overflow-y-auto border-r border-fuchsia-500/30 bg-[#0e081d] shadow-[0_0_35px_rgba(168,85,247,0.3)]">
                <div className="flex items-center justify-between border-b border-purple-500/20 px-4 py-3">
                  <span className="text-xs font-semibold tracking-widest text-fuchsia-300 uppercase">
                    GYM // OS
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg border border-purple-500/30 bg-purple-950/50 px-2.5 py-1 text-xs font-medium text-purple-100 hover:border-fuchsia-400/60"
                  >
                    Close
                  </button>
                </div>
                <Sidebar
                  activeTab={activeTab}
                  setActiveTab={handleTabChange}
                  onLogout={handleLogout}
                />
              </aside>
            </div>
          )}

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="sticky top-0 z-30 flex items-center gap-2 border-b border-purple-500/20 bg-[#0b0717]/85 px-3 py-2 backdrop-blur-xl md:block md:px-0 md:py-0">
              <button
                type="button"
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-500/35 bg-[#160e2c] text-fuchsia-200 shadow-[0_0_16px_rgba(168,85,247,0.22)] transition hover:border-fuchsia-400 hover:text-white md:hidden"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              <div className="min-w-0 flex-1">
                <Topbar activeTab={activeTab} onLogout={handleLogout} />
              </div>
            </div>

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-6">
              {activeTab === "Dashboard" && <Dashboard />}
              {activeTab === "Members" && <Members />}
              {activeTab === "Renewals" && <Renewals />}
              {activeTab === "Attendance" && <Attendance />}
              {activeTab === "PlansFees" && <PlansFees />}
              {activeTab !== "Dashboard" &&
                activeTab !== "Members" &&
                activeTab !== "Renewals" &&
                activeTab !== "Attendance" &&
                activeTab !== "PlansFees" && (
                  <div className="cyber-card rounded-2xl p-6">
                    <p className="text-purple-200">
                      {activeTab} — next banate hain.
                    </p>
                  </div>
                )}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}
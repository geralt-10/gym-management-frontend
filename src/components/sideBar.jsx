const menuItems = [
  "Dashboard",
  "Members",
  "Attendance",
  "Plans & Fees",
  "Renewals",
];

export default function Sidebar({ activeTab, setActiveTab }) {
  return (
    <div className="flex h-full w-full flex-col gap-2 bg-[#0d081a]/95 p-4 text-purple-50">
      <div className="px-3 py-4">
        <h1 className="text-xl font-bold tracking-wider text-white">
          GYM{" "}
          <span className="bg-gradient-to-r from-purple-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
            OS
          </span>
        </h1>
        <p className="mt-0.5 text-[11px] tracking-widest text-purple-300/60 uppercase">
          Neon Roster
        </p>
      </div>

      <nav className="flex flex-col gap-1.5">
        {menuItems.map((item) => {
          const isActive = activeTab === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setActiveTab(item)}
              className={`rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                isActive
                  ? "cyber-btn-primary border border-fuchsia-300/40 font-semibold text-white"
                  : "border border-transparent text-purple-200/75 hover:border-purple-500/30 hover:bg-purple-950/50 hover:text-white"
              }`}
            >
              {item}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
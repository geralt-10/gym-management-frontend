export default function Topbar({ activeTab, onLogout }) {
  return (
    <header className="flex w-full items-center justify-between bg-transparent px-2 py-2.5 md:px-6 md:py-4">
      <div className="min-w-0">
        <p className="text-[10px] font-medium tracking-[0.2em] text-fuchsia-300/75 uppercase">
          GYM // OS
        </p>
        <h1 className="truncate text-base font-semibold text-white sm:text-lg">
          {activeTab}
        </h1>
      </div>

      {onLogout && (
        <button
          type="button"
          onClick={onLogout}
          className="shrink-0 rounded-xl border border-purple-500/35 bg-[#160e2c] px-3.5 py-2 text-xs font-medium text-purple-100 shadow-[0_0_12px_rgba(168,85,247,0.16)] transition hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 hover:shadow-[0_0_16px_rgba(244,63,94,0.22)]"
        >
          Logout
        </button>
      )}
    </header>
  );
}
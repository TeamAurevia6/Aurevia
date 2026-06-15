export default function HelpdeskAgentBanner() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <div className="bg-white size-10 rounded-xl flex items-center justify-center text-white shadow-sm">
          <img src="/Icon.png" alt="Icon" className="h-6 w-6 object-contain " />
        </div>
        <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-emerald-500" />
      </div>
      <div>
        <h4 className="font-display text-sm font-bold text-white leading-tight uppercase">
          Juno
        </h4>
        <p className="font-body text-[10px] font-bold text-white uppercase tracking-widest">
          Your Friendly Guide
          <div className="inline-flex items-center gap-2 px-3 py-1 text-xs text-green-400 font-semibold tracking-wide uppercase">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
            </span>
            Online
          </div>
        </p>
      </div>
    </div>
  );
}

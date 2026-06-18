import {
  Check,
  AlertCircle,
  RefreshCw,
  BarChart2,
  Download,
} from "lucide-react";

export default function UploadSummaryCard({ summary, errors }) {
  if (!summary) return null;

  const handleDownloadErrors = () => {
    if (!errors || errors.length === 0) return;

    // Format error details nicely for download
    const errorLog = {
      timestamp: new Date().toISOString(),
      statistics: {
        totalRows: summary.total,
        successfullyImported: summary.imported,
        failedRecords: summary.failed,
        duplicateRecords: summary.duplicates,
      },
      errors: errors.map((e) => ({
        row: e.row,
        error: e.error,
      })),
    };

    const blob = new Blob([JSON.stringify(errorLog, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `aurevia_upload_error_report_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      label: "Total Rows",
      value: summary.total,
      icon: BarChart2,
      color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    },
    {
      label: "Successfully Imported",
      value: summary.imported,
      icon: Check,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      label: "Failed Records",
      value: summary.failed,
      icon: AlertCircle,
      color: "text-red-400 bg-red-500/10 border-red-500/20",
    },
    {
      label: "Duplicate Records",
      value: summary.duplicates,
      icon: RefreshCw,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
  ];

  return (
    <div className="w-full p-5 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl flex flex-col gap-5 shadow-2xl relative overflow-hidden transition-all duration-300">
      {/* Reflective corner aura */}
      <div className="absolute -bottom-16 -right-16 w-32 h-32 rounded-full bg-emerald-500/5 blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h3 className="text-sm font-bold text-white tracking-wide">
            Import Operation Summary
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Summary of parsed records from the uploaded batch
          </p>
        </div>
        {summary.imported > 0 && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 animate-pulse">
            Sync Complete
          </span>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="p-4 rounded-xl border border-white/5 bg-[#0f172a]/30 hover:bg-white/5 transition-all duration-300 flex flex-col gap-2 relative group hover:scale-[1.02]"
            >
              <div
                className={`size-8 rounded-lg flex items-center justify-center border ${stat.color} transition-transform duration-300 group-hover:scale-105`}
              >
                <Icon className="size-4.5" />
              </div>
              <div>
                <span className="text-[9px] text-slate-400 font-semibold block uppercase tracking-wider leading-none">
                  {stat.label}
                </span>
                <span className="text-xl font-bold text-white tracking-tight mt-1.5 block">
                  {stat.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Download action if there are errors */}
      {errors && errors.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-white/5 bg-white/2 mt-1">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4.5 text-amber-400 shrink-0" />
            <p className="text-[11px] text-slate-300 leading-normal">
              Validation failures occurred during parsing. You can download the
              error report to troubleshoot.
            </p>
          </div>
          <button
            onClick={handleDownloadErrors}
            className="px-3 py-1.5 rounded-lg text-[10px] font-bold bg-white/5 hover:bg-white/10 text-white border border-white/10 flex items-center gap-1.5 transition-all cursor-pointer shadow-md shrink-0 active:scale-95"
          >
            <Download className="size-3.5" />
            Download Error Report
          </button>
        </div>
      )}
    </div>
  );
}

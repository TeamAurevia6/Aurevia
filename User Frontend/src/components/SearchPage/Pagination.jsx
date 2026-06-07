import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-2 mt-12">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2.5 rounded-xl border border-slate-200/80 text-cyan-700 disabled:opacity-30 bg-white/50 hover:bg-white/80 hover:border-cyan-500/50 hover:text-cyan-800 disabled:hover:bg-white/50 disabled:hover:border-slate-200/80 disabled:hover:text-cyan-700 transition-all duration-300"
      >
        <ChevronLeft size={25} />
      </button>

      {pages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`w-10 h-10 rounded-xl font-bold text-sm transition-all border ${
            currentPage === page
              ? "bg-cyan-600 text-white border-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.3)]"
              : "bg-white/50 border border-slate-200/80 text-slate-700 hover:bg-white/80 hover:border-cyan-500/30 hover:text-cyan-700"
          }`}
        >
          {page}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-2.5 rounded-xl border border-slate-200/80 text-cyan-700 disabled:opacity-30 bg-white/50 hover:bg-white/80 hover:border-cyan-500/50 hover:text-cyan-800 disabled:hover:bg-white/50 disabled:hover:border-slate-200/80 disabled:hover:text-cyan-700 transition-all duration-300"
      >
        <ChevronRight size={25} />
      </button>
    </div>
  );
};

export default Pagination;
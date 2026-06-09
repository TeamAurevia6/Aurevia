import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const getPagesToRender = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }

    pages.push(1);

    let start = Math.max(2, currentPage - 1);
    let end = Math.min(totalPages - 1, currentPage + 1);

    if (currentPage <= 3) {
      end = 4;
    } else if (currentPage >= totalPages - 2) {
      start = totalPages - 3;
    }

    if (start > 2) {
      pages.push('ellipsis-start');
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (end < totalPages - 1) {
      pages.push('ellipsis-end');
    }

    pages.push(totalPages);

    return pages;
  };

  const pagesToRender = getPagesToRender();

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 mt-12">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2.5 rounded-xl border border-slate-200/80 text-cyan-700 disabled:opacity-30 bg-white/50 hover:bg-white/80 hover:border-cyan-500/50 hover:text-cyan-800 disabled:hover:bg-white/50 disabled:hover:border-slate-200/80 disabled:hover:text-cyan-700 transition-all duration-300 cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronLeft size={20} />
      </button>

      {pagesToRender.map((page, idx) => {
        if (page === 'ellipsis-start' || page === 'ellipsis-end') {
          return (
            <span
              key={`ellipsis-${idx}`}
              className="w-10 h-10 flex items-center justify-center font-bold text-slate-400 select-none text-sm"
            >
              ...
            </span>
          );
        }

        return (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-10 h-10 rounded-xl font-bold text-sm transition-all border cursor-pointer ${
              currentPage === page
                ? "bg-cyan-600 text-white border-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.3)]"
                : "bg-white/50 border border-slate-200/80 text-slate-700 hover:bg-white/80 hover:border-cyan-500/30 hover:text-cyan-700"
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-2.5 rounded-xl border border-slate-200/80 text-cyan-700 disabled:opacity-30 bg-white/50 hover:bg-white/80 hover:border-cyan-500/50 hover:text-cyan-800 disabled:hover:bg-white/50 disabled:hover:border-slate-200/80 disabled:hover:text-cyan-700 transition-all duration-300 cursor-pointer disabled:cursor-not-allowed"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
};

export default Pagination;
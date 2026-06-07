import { useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import FilterDropdown from "./FilterDropdown";

const SearchHeader = ({ onSearch, onFilterApply, onFilterClear }) => {
  const [query, setQuery] = useState("");

  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    onSearch(value); // Live search update
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <div className="relative z-30 bg-white/40 backdrop-blur-2xl rounded-3xl p-5 md:p-8 border border-white/40 shadow-[0_8px_32px_rgba(15,23,42,0.06)] mb-6 md:mb-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Quote - Responsive text sizing */}
        <div className="max-w-xl">
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-slate-800 leading-tight">
            Build connections that shape your <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">future</span>.
          </h2>
        </div>

        {/* Search and Filters - Stacked on mobile, row on desktop */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto lg:flex-1 lg:justify-end">
          <form onSubmit={handleSubmit} className="relative w-full sm:max-w-sm">
            <input
              type="text"
              placeholder="Search name, skills or designation..."
              value={query}
              onChange={handleChange}
              className="w-full pl-5 pr-14 py-3.5 bg-white/50 border border-slate-200/60 rounded-2xl outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all text-slate-800 placeholder:text-slate-500 font-medium text-md hover:border-slate-300 backdrop-blur-md"
            />
            <button
              type="submit"
              className="absolute group right-1.5 top-1/2 -translate-y-1/2 p-2.5 bg-linear-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:from-cyan-400 hover:to-blue-500 transition-all shadow-md shadow-cyan-500/10"
            >
              <SearchIcon size={18} />

              {/* Floating Label - Hidden on touch devices */}
              <span className="hidden md:block absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap shadow-md border border-slate-700">
                Search
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 border-r border-b border-slate-700 rotate-45"></span>
              </span>
            </button>
          </form>

          <div className="w-full sm:w-auto">
            <FilterDropdown onApply={onFilterApply} onClear={onFilterClear} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchHeader;

import { useState, useRef, useEffect } from "react";
import { Filter, Check } from "lucide-react";

const FilterDropdown = ({ onApply, onClear }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState("All");
  const [selectedSkills, setSelectedSkills] = useState([]);
  const dropdownRef = useRef(null);

  const roles = ["All", "Student", "Alumni"];
  const skillsList = [
    "React",
    "Node.js",
    "Java",
    "Python",
    "Data Science",
    "UI/UX",
    "DevOps",
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleRoleChange = (role) => {
    setSelectedRole(role);
    onApply({ role, skills: selectedSkills });
  };

  const toggleSkill = (skill) => {
    const newSkills = selectedSkills.includes(skill)
      ? selectedSkills.filter((s) => s !== skill)
      : [...selectedSkills, skill];

    setSelectedSkills(newSkills);
    onApply({ role: selectedRole, skills: newSkills });
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setSelectedRole("All");
    setSelectedSkills([]);
    onClear();
    setIsOpen(false);
  };

  return (
    <div className="relative w-full sm:w-auto" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full sm:w-auto relative group flex items-center justify-center gap-2 p-3.5 rounded-2xl font-bold transition-all shadow-sm border md:w-65 lg:w-auto ${
          isOpen || selectedRole !== "All" || selectedSkills.length > 0
            ? "border-cyan-500 text-cyan-700 bg-cyan-500/10"
            : "border-slate-200/80 text-slate-700 bg-white/50 hover:border-slate-300"
        }`}
      >
        <div className="lg:hidden">Filters</div>
        <Filter size={20} />
        <span className="hidden md:block absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap shadow-md border border-slate-700">
          Filters
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 border-r border-b border-slate-700 rotate-45"></span>
        </span>
        {(selectedSkills.length > 0 || selectedRole !== "All") && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-cyan-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-white">
            {(selectedRole !== "All" ? 1 : 0) + selectedSkills.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-full sm:w-72 bg-white/95 backdrop-blur-2xl rounded-3xl shadow-[0_8px_32px_rgba(15,23,42,0.15)] border border-slate-100 z-[100] overflow-hidden animate-in fade-in zoom-in duration-200">
          <div className="p-6 space-y-6">
            <div>
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">
                Role
              </h4>
              <div className="flex flex-wrap gap-2">
                {roles.map((role) => (
                  <button
                    key={role}
                    onClick={() => handleRoleChange(role)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                      selectedRole === role
                        ? "bg-cyan-600 border-cyan-500 text-white shadow-sm"
                        : "bg-slate-50 border-slate-200/60 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">
                Skills
              </h4>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {skillsList.map((skill) => (
                  <button
                    key={skill}
                    onClick={() => toggleSkill(skill)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold transition-all border ${
                      selectedSkills.includes(skill)
                        ? "bg-cyan-600 border-cyan-500 text-white shadow-sm"
                        : "bg-slate-50 border-slate-200/60 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {skill}
                    {selectedSkills.includes(skill) && <Check size={12} />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50/55 border-t border-slate-100 flex gap-2">
            <button
              onClick={handleClear}
              className="flex-1 py-3 text-md font-bold text-cyan-600 hover:bg-cyan-50 rounded-xl transition-all"
            >
              Clear All
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterDropdown;

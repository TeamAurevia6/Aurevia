import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, isAuthenticated } from "../services/authService";
import { getAllUsers } from "../utils/selectors";
import SearchHeader from "../components/SearchPage/SearchHeader";
import ResultsGrid from "../components/SearchPage/ResultsGrid";
import Pagination from "../components/SearchPage/Pagination";
import Sidebar from "../components/Dashboard/Sidebar/Sidebar";
import MobileSidebar from "../components/Dashboard/Sidebar/MobileSidebar";

const SearchPage = () => {
  const [displayProfiles, setDisplayProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchParams, setSearchParams] = useState({
    query: "",
    role: "All",
    skills: [],
  });

  const pageSize = 15;
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
      const myId = userStr ? JSON.parse(userStr).id : '';
      const blockedIds = JSON.parse(localStorage.getItem('aurevia_blocked_user_ids') || '[]');
      let filtered = getAllUsers().filter(p => 
        p.id.toString() !== myId.toString() &&
        !blockedIds.includes(p.id.toString()) && 
        localStorage.getItem(`aurevia_conn_${myId}_${p.id}`) !== 'blocked'
      );
      if (searchParams.query) {
        const q = searchParams.query.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.designation.toLowerCase().includes(q) ||
            p.skills.some((s) => s.toLowerCase().includes(q)),
        );
      }
      if (searchParams.role !== "All") {
        filtered = filtered.filter((p) => p.role === searchParams.role);
      }
      if (searchParams.skills.length > 0) {
        filtered = filtered.filter((p) =>
          searchParams.skills.some((s) => p.skills.includes(s)),
        );
      }

      const total = Math.ceil(filtered.length / pageSize);
      setTotalPages(total || 1);

      const validPage = Math.min(currentPage, total || 1);
      if (validPage !== currentPage) setCurrentPage(validPage);

      const start = (validPage - 1) * pageSize;
      const paginated = filtered.slice(start, start + pageSize);

      setDisplayProfiles(paginated);
      setLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [searchParams, currentPage, navigate]);

  const handleSearch = (query) => {
    setSearchParams((prev) => ({ ...prev, query }));
    setCurrentPage(1);
  };

  const handleFilterApply = (filters) => {
    setSearchParams((prev) => ({ ...prev, ...filters }));
    setCurrentPage(1);
  };

  const handleFilterClear = () => {
    setSearchParams({ query: "", role: "All", skills: [] });
    setCurrentPage(1);
  };

  const [currentUser] = useState(() => getCurrentUser());

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated() || !currentUser) {
      navigate("/login");
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-gray-50/80">
      {/* Mobile sidebar + top bar */}
      <MobileSidebar currentUser={currentUser} />

      <div className="flex">
        {/* Left sidebar — desktop */}
        <Sidebar currentUser={currentUser} />
        <main className="flex-1 min-w-0 flex flex-col min-h-screen pt-[76px] pb-7 px-4 sm:px-7 lg:pt-7 bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5]">
          <div className="flex-1">
            <SearchHeader
              onSearch={handleSearch}
              onFilterApply={handleFilterApply}
              onFilterClear={handleFilterClear}
            />

            <ResultsGrid profiles={displayProfiles} loading={loading} />

            {!loading && displayProfiles.length > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default SearchPage;

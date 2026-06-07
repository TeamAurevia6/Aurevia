import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// import { getToken } from '../services/authService';
import SearchHeader from '../components/SearchPage/SearchHeader';
import ResultsGrid from '../components/SearchPage/ResultsGrid';
import Pagination from '../components/SearchPage/Pagination';

const SearchPage = () => {
  const [displayProfiles, setDisplayProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchParams, setSearchParams] = useState({ query: '', role: 'All', skills: [] });
  
  const pageSize = 15;
  const navigate = useNavigate();

  useEffect(() => {
    // if (!getToken()) {
    //   navigate('/login');
    //   return;
    // }

    // 20 Unique Profiles with connectionStatus: 'synced', 'pending', or 'none'
    const mockProfiles = [
      // Alumni (10)
      { id: 101, name: "Sarah Jenkins", avatar: "https://i.pravatar.cc/150?u=101", designation: "Senior Software Engineer @ Google", role: "Alumni", skills: ["React", "Node.js", "Go"], mutualConnections: 12, connectionStatus: 'synced' },
      { id: 102, name: "Elena Rodriguez", avatar: "https://i.pravatar.cc/150?u=102", designation: "UX Director @ Airbnb", role: "Alumni", skills: ["UI/UX", "Figma", "Research"], mutualConnections: 8, connectionStatus: 'pending' },
      { id: 103, name: "David Chen", avatar: "https://i.pravatar.cc/150?u=103", designation: "Product Manager @ Meta", role: "Alumni", skills: ["Product", "Strategy", "Growth"], mutualConnections: 15, connectionStatus: 'none' },
      { id: 104, name: "Marcus Thorne", avatar: "https://i.pravatar.cc/150?u=104", designation: "Data Scientist @ Netflix", role: "Alumni", skills: ["Python", "ML", "SQL"], mutualConnections: 3, connectionStatus: 'synced' },
      { id: 105, name: "Aisha Khan", avatar: "https://i.pravatar.cc/150?u=105", designation: "Marketing Lead @ Spotify", role: "Alumni", skills: ["Growth", "Branding"], mutualConnections: 20, connectionStatus: 'none' },
      { id: 106, name: "Alex Rivera", avatar: "https://i.pravatar.cc/150?u=106", designation: "Full Stack Dev @ Vercel", role: "Alumni", skills: ["Next.js", "React", "Node.js"], mutualConnections: 7, connectionStatus: 'pending' },
      { id: 107, name: "Tom Wilson", avatar: "https://i.pravatar.cc/150?u=107", designation: "DevOps Engineer @ Stripe", role: "Alumni", skills: ["DevOps", "Docker", "K8s"], mutualConnections: 11, connectionStatus: 'none' },
      { id: 108, name: "Lisa Wang", avatar: "https://i.pravatar.cc/150?u=108", designation: "Frontend Dev @ Shopify", role: "Alumni", skills: ["React", "CSS", "JS"], mutualConnections: 9, connectionStatus: 'synced' },
      { id: 109, name: "Kevin Park", avatar: "https://i.pravatar.cc/150?u=109", designation: "Backend Dev @ Uber", role: "Alumni", skills: ["Go", "Java", "Redis"], mutualConnections: 6, connectionStatus: 'none' },
      { id: 110, name: "Sophie Miller", avatar: "https://i.pravatar.cc/150?u=110", designation: "Product Designer @ Figma", role: "Alumni", skills: ["UI/UX", "Design Systems"], mutualConnections: 18, connectionStatus: 'pending' },
      
      // Students (10)
      { id: 201, name: "John Smith", avatar: "https://i.pravatar.cc/150?u=201", designation: "Computer Science Junior @ SKFGI", role: "Student", skills: ["Python", "Java", "React"], mutualConnections: 5, connectionStatus: 'synced' },
      { id: 202, name: "Priya Sharma", avatar: "https://i.pravatar.cc/150?u=202", designation: "Software Intern @ Amazon", role: "Student", skills: ["Java", "AWS", "C++"], mutualConnections: 4, connectionStatus: 'none' },
      { id: 203, name: "Rahul Verma", avatar: "https://i.pravatar.cc/150?u=203", designation: "Final Year CSE @ SKFGI", role: "Student", skills: ["Python", "Django", "SQL"], mutualConnections: 2, connectionStatus: 'pending' },
      { id: 204, name: "Ananya Das", avatar: "https://i.pravatar.cc/150?u=204", designation: "Pre-final Year IT @ SKFGI", role: "Student", skills: ["React", "Tailwind", "JS"], mutualConnections: 6, connectionStatus: 'none' },
      { id: 205, name: "Vikram Singh", avatar: "https://i.pravatar.cc/150?u=205", designation: "Sophomore ECE @ SKFGI", role: "Student", skills: ["C++", "Embedded Systems"], mutualConnections: 1, connectionStatus: 'synced' },
      { id: 206, name: "Sneha Kapoor", avatar: "https://i.pravatar.cc/150?u=206", designation: "Junior CSE @ SKFGI", role: "Student", skills: ["Java", "Spring Boot"], mutualConnections: 3, connectionStatus: 'none' },
      { id: 207, name: "Arjun Mehta", avatar: "https://i.pravatar.cc/150?u=207", designation: "Final Year IT @ SKFGI", role: "Student", skills: ["Node.js", "MongoDB", "Express"], mutualConnections: 9, connectionStatus: 'pending' },
      { id: 208, name: "Ishita Roy", avatar: "https://i.pravatar.cc/150?u=208", designation: "Sophomore CSE @ SKFGI", role: "Student", skills: ["Python", "Data Structures"], mutualConnections: 2, connectionStatus: 'none' },
      { id: 209, name: "Karan Malhotra", avatar: "https://i.pravatar.cc/150?u=209", designation: "Junior ECE @ SKFGI", role: "Student", skills: ["C", "Arduino", "IoT"], mutualConnections: 5, connectionStatus: 'synced' },
      { id: 210, name: "Megha Gupta", avatar: "https://i.pravatar.cc/150?u=210", designation: "Final Year CSE @ SKFGI", role: "Student", skills: ["React Native", "Firebase"], mutualConnections: 7, connectionStatus: 'none' }
    ];

    // setLoading(true);
    // window.scrollTo({ top: 0, behavior: 'smooth' });

    const timer = setTimeout(() => {
      let filtered = mockProfiles;
      if (searchParams.query) {
        const q = searchParams.query.toLowerCase();
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(q) ||
          p.designation.toLowerCase().includes(q) ||
          p.skills.some(s => s.toLowerCase().includes(q))
        );
      }
      if (searchParams.role !== 'All') {
        filtered = filtered.filter(p => p.role === searchParams.role);
      }
      if (searchParams.skills.length > 0) {
        filtered = filtered.filter(p => 
          searchParams.skills.some(s => p.skills.includes(s))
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
    setSearchParams(prev => ({ ...prev, query }));
    setCurrentPage(1);
  };

  const handleFilterApply = (filters) => {
    setSearchParams(prev => ({ ...prev, ...filters }));
    setCurrentPage(1);
  };

  const handleFilterClear = () => {
    setSearchParams({ query: '', role: 'All', skills: [] });
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col min-h-screen p-7 bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5]">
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
    </div>
  );
};

export default SearchPage;
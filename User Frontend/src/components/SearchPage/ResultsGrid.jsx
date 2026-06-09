import ProfileCard from "./ProfileCard";

const ResultsGrid = ({ profiles, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="h-64 bg-white/40 backdrop-blur-2xl rounded-3xl border border-white/40 animate-pulse"
          ></div>
        ))}
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div className="bg-white/40 backdrop-blur-[32px] rounded-[32px] p-20 text-center border border-white/40 shadow-[0_8px_32px_rgba(15,23,42,0.06)]">
        <h3 className="text-xl font-bold text-cyan-700 mb-2">
          No profiles found
        </h3>
        <p className="text-slate-600 font-medium">
          Try adjusting your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
      {profiles.map((profile) => (
        <ProfileCard key={profile.id} profile={profile} />
      ))}
    </div>
  );
};

export default ResultsGrid;

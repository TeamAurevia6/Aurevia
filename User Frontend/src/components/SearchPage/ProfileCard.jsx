import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, ExternalLink, Users, Check, Clock, Ban } from "lucide-react";
import api from "../../services/api";
import { getCurrentUser } from "../../services/authService";

const ProfileCard = ({ profile }) => {
  const navigate = useNavigate();
  const [status, setStatus] = useState("none");
  const currentUser = getCurrentUser();

  const getStatusKey = () => currentUser ? `aurevia_conn_${currentUser.id}_${profile.id}` : null;

  useEffect(() => {
    const updateStatus = () => {
      const blockedIds = JSON.parse(localStorage.getItem('aurevia_blocked_user_ids') || '[]');
      if (blockedIds.includes(profile.id.toString())) {
        setStatus('blocked');
        return;
      }
      const key = getStatusKey();
      if (key) {
        const stored = localStorage.getItem(key);
        if (stored) {
          if (stored === 'connected') setStatus('synced');
          else if (stored === 'requested') setStatus('pending');
          else setStatus(stored);
          return;
        }
      }
      setStatus(profile.connectionStatus || "none");
    };

    updateStatus();

    window.addEventListener('aurevia_connection_change', updateStatus);
    return () => {
      window.removeEventListener('aurevia_connection_change', updateStatus);
    };
  }, [profile.id, currentUser]);

  // const handleUnsync = async (e) => {
  //   if (e && e.stopPropagation) e.stopPropagation();
  //   if (window.confirm(`Are you sure you want to unsync with ${profile.name}?`)) {
  //     try {
  //       await unsyncUser(profile.id);
  //       setStatus('none');
  //       showSuccess(`Unsynced with ${profile.name}`);
  //     } catch (err) {
  //       console.error(err);
  //     }
  //   }
  // };

  const handleSyncRequest = async (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    try {
      await api.post('/api/connections/request', { receiverId: profile.id });
      const key = getStatusKey();
      if (key) {
        localStorage.setItem(key, 'requested');
      }
      setStatus('pending');
      window.dispatchEvent(new Event('aurevia_connection_change'));
    } catch (err) {
      console.error('Error sending sync request:', err);
    }
  };

  return (
    <>
      <div
        onClick={() => navigate(`/profile/${profile.id}`)}
        className="bg-white/40 backdrop-blur-2xl rounded-3xl p-5 border border-white/40 group relative cursor-pointer shadow-sm hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(2,30,169,0.5)] transition-all duration-300"
      >
        {/* Role Badge */}
        <div className="absolute top-3 right-3">
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border ${
              profile.role.toLowerCase() === "alumni"
                ? "bg-indigo-55 text-indigo-700 border-indigo-200"
                : "bg-cyan-55 text-cyan-700 border-cyan-200"
            }`}
          >
            {profile.role}
          </span>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-cyan-500/20 group-hover:border-cyan-500 shrink-0 transition-colors duration-300">
            <img
              src={profile.avatar}
              alt={profile.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 pr-16">
            <h3 className="text-lg font-bold text-slate-800 truncate group-hover:text-cyan-600 transition-colors duration-300">
              {profile.name}
            </h3>
            <p className="text-sm text-slate-600 font-medium truncate group-hover:text-cyan-500 transition-colors duration-300">
              {profile.designation}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {profile.skills.slice(0, 3).map((skill, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 bg-white/60 border border-slate-200/80 rounded-lg text-[10px] font-semibold text-cyan-700 group-hover:bg-white/80 group-hover:border-cyan-200 transition-all duration-300"
              >
                {skill}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-[13px] text-slate-500 font-medium group-hover:text-slate-700 transition-colors duration-300">
            <Users size={12} className="text-cyan-400/80" />
            <span>{profile.mutualConnections} Mutual</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200/50 flex items-center gap-2">
          {/* Connection Action Button */}
          <div className="flex-1">
            {status === "none" && (
              <button
                onClick={handleSyncRequest}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-cyan-500/10 text-cyan-700 hover:bg-cyan-600 hover:text-white border border-cyan-500/20 hover:border-cyan-500 rounded-xl text-xs font-bold transition-all duration-300"
              >
                <UserPlus size={15} />
                Sync
              </button>
            )}

            {status === "pending" && (
              <button
                disabled
                onClick={(e) => e.stopPropagation()}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-slate-100/50 border border-slate-200 text-slate-400 rounded-xl text-xs font-bold cursor-default"
              >
                <Clock size={15} />
                Pending
              </button>
            )}

            {status === "synced" && (
              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  disabled
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold cursor-default"
                >
                  <Check size={15} />
                  Synced
                </button>
              </div>
            )}

            {status === "blocked" && (
              <button
                disabled
                onClick={(e) => e.stopPropagation()}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-slate-100/50 border border-slate-200 text-slate-400 rounded-xl text-xs font-bold cursor-not-allowed"
              >
                <Ban size={15} />
                Sync
              </button>
            )}
          </div>
          <Link
            to={`/profile/${profile.id}`}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-linear-to-r from-cyan-500 to-blue-600 text-white rounded-xl text-xs font-bold hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 shadow-[0_0_12px_rgba(6,182,212,0.2)] hover:shadow-[0_0_18px_rgba(6,182,212,0.4)]"
          >
            <ExternalLink size={15} />
            Profile
          </Link>
        </div>
      </div>

      {/* <SyncRequestModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        profileName={profile.name}
        onSuccess={handleSyncRequestSent}
      /> */}
    </>
  );
};

export default ProfileCard;

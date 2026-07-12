import React, { useState, useEffect } from 'react';
import { X, ShieldAlert, Ban } from 'lucide-react';
import { getBlockedUsers, unblockUser } from '../../services/settingsService';

/**
 * BlockedAccountsModal — Displays the list of blocked accounts.
 *
 * Props:
 *   isOpen    – boolean
 *   onClose   – function
 *   addToast  – function (toast helper)
 */
export default function BlockedAccountsModal({ isOpen, onClose, addToast }) {
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      const fetchList = async () => {
        try {
          const list = await getBlockedUsers();
          setBlockedUsers(list);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      };
      fetchList();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUnblock = async (userId, name) => {
    try {
      await unblockUser(userId);
      setBlockedUsers(prev => prev.filter(u => u.id.toString() !== userId.toString()));
      addToast?.(`${name} unblocked successfully`, 'success');
    } catch (e) {
      addToast?.(`Failed to unblock ${name}`, 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-lg bg-white/75 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-[0_24px_64px_rgba(0,0,0,0.12)] flex flex-col max-h-[80vh] overflow-hidden animate-in fade-in zoom-in-95 duration-250">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-red-50 text-red-500">
              <Ban className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-gray-900 tracking-tight">
                Blocked Accounts
              </h2>
              <p className="text-xs text-gray-500 font-medium">
                Manage accounts you have restricted
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable list */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          {loading ? (
            // Glass Morphic skeletons
            Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="flex items-center gap-3 p-4 bg-white/30 border border-white/40 rounded-2xl animate-pulse">
                <div className="w-11 h-11 rounded-full bg-gray-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 bg-gray-200 rounded w-1/3" />
                  <div className="h-2.5 bg-gray-150 rounded w-1/2" />
                </div>
                <div className="w-16 h-8 bg-gray-200 rounded-xl" />
              </div>
            ))
          ) : blockedUsers.length > 0 ? (
            blockedUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between gap-4 p-4 bg-white/45 backdrop-blur-md border border-white/50 rounded-2xl shadow-xs hover:bg-white/60 hover:shadow-sm hover:scale-[1.01] transition-all duration-200"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-11 h-11 rounded-full object-cover ring-2 ring-gray-100/50 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-gray-900 truncate">
                        {user.name}
                      </h4>
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500 border border-gray-200/50">
                        {user.role}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5 font-medium">
                      {user.designation}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleUnblock(user.id, user.name)}
                  className="px-4 py-2 bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-600 text-xs font-bold rounded-xl border border-gray-200/60 hover:border-red-200/50 transition-all duration-200 cursor-pointer shrink-0"
                >
                  Unblock
                </button>
              </div>
            ))
          ) : (
            // Glass Morphic Empty State Card
            <div className="flex flex-col items-center justify-center p-8 border border-white/50 rounded-2xl bg-white/40 backdrop-blur-md text-center py-12">
              <div className="w-12 h-12 rounded-full bg-cyan-50/70 border border-cyan-100 flex items-center justify-center text-cyan-600 mb-4 animate-bounce">
                <ShieldAlert className="size-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-800">
                No blocked accounts found
              </h3>
              <p className="text-xs text-gray-500 mt-1 max-w-[240px] leading-relaxed font-medium">
                Users you block from the profile or posts menu will show up here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

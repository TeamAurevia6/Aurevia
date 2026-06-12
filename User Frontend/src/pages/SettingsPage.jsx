import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Dashboard/Sidebar/Sidebar';
import MobileSidebar from '../components/Dashboard/Sidebar/MobileSidebar';
import Toast from '../components/shared/Toast';
import useToast from '../hooks/useToast';
import { getCurrentUser, isAuthenticated } from '../services/authService';
import { getActivities } from '../services/settingsService';

// Settings subcomponents
import SettingsCard from '../components/settings/SettingsCard';
import ChangePasswordModal from '../components/settings/ChangePasswordModal';
import BlockedAccountsModal from '../components/settings/BlockedAccountsModal';
import ActivityTabs from '../components/settings/ActivityTabs';
import ActivityPostCard from '../components/settings/ActivityPostCard';
import ActivityCommentThread from '../components/settings/ActivityCommentThread';

/**
 * SettingsPage — Main settings management page.
 * Includes Change Password, Blocked Accounts, and My Activities tabs.
 */
export default function SettingsPage() {
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();

  // Authentication check
  const [currentUser] = useState(() => getCurrentUser());

  // Main page state structure matching requirements
  const [state, setState] = useState({
    passwordModalOpen: false,
    blockedUsersModalOpen: false,
    activeTab: 'likes',
    blockedUsers: [],
    activities: {
      likes: [],
      comments: [],
      tags: [],
      posts: []
    },
    loading: false
  });

  useEffect(() => {
    if (!isAuthenticated() || !currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  // Load activities when activeTab changes or activity update event is fired
  useEffect(() => {
    if (!currentUser) return;

    let active = true;
    const loadActivities = async () => {
      try {
        const data = await getActivities(state.activeTab);
        if (active) {
          setState(prev => ({
            ...prev,
            activities: {
              ...prev.activities,
              [state.activeTab]: data
            }
          }));
        }
      } catch (err) {
        console.error('Failed to load activities:', err);
      }
    };

    // First load includes loading state spinner
    const initialLoad = async () => {
      setState(prev => ({ ...prev, loading: true }));
      await loadActivities();
      if (active) {
        setState(prev => ({ ...prev, loading: false }));
      }
    };

    initialLoad();

    // Listen to live activity changes
    window.addEventListener('aurevia_activities_change', loadActivities);

    return () => {
      active = false;
      window.removeEventListener('aurevia_activities_change', loadActivities);
    };
  }, [state.activeTab, currentUser]);

  if (!currentUser) return null;

  const handleTabChange = (tabId) => {
    setState(prev => ({ ...prev, activeTab: tabId }));
  };

  const setPasswordModalOpen = (open) => {
    setState(prev => ({ ...prev, passwordModalOpen: open }));
  };

  const setBlockedUsersModalOpen = (open) => {
    setState(prev => ({ ...prev, blockedUsersModalOpen: open }));
  };

  const currentTabActivities = state.activities[state.activeTab] || [];

  return (
    <div className="min-h-screen bg-gray-50/80">
      {/* Mobile Top Navigation + Drawer Trigger */}
      <MobileSidebar currentUser={currentUser} />

      <div className="flex min-h-screen">
        {/* Left Desktop Sidebar */}
        <Sidebar currentUser={currentUser} />

        {/* Center Main Scrollable Panel */}
        <main className="flex-1 min-w-0 pt-19 pb-12 px-4 sm:px-7 lg:pt-8 bg-linear-to-br from-[#83c8f5]/65 via-[#eff4f9]/85 to-[#83c8f5]/65">
          <div className="max-w-2xl mx-auto space-y-6">
            
            {/* Page Header */}
            <div className="pb-3 border-b border-gray-200/50">
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Settings
              </h1>
              <p className="text-sm text-gray-500 font-medium mt-1">
                Manage your account and activity
              </p>
            </div>

            {/* Section 1: Change Password Card */}
            <SettingsCard
              title="Change Password"
              description="Update your account password securely."
              actionLabel="Change Password"
              onAction={() => setPasswordModalOpen(true)}
            />

            {/* Section 2: Blocked Accounts Card */}
            <SettingsCard
              title="Blocked Accounts"
              description="Manage users you have blocked."
              actionLabel="View Blocked Accounts"
              onAction={() => setBlockedUsersModalOpen(true)}
            />

            {/* Section 3: My Activities Card */}
            <SettingsCard title="My Activities">
              {/* Custom Tabs Navigation */}
              <ActivityTabs
                activeTab={state.activeTab}
                onChange={handleTabChange}
              />

              {/* Render Activities Tab Content */}
              <div className="space-y-4">
                {state.loading ? (
                  // Glassmorphic Skeleton Loaders
                  Array.from({ length: 2 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-white/50 backdrop-blur-md rounded-2xl shadow-xs border border-white/50 p-5 animate-pulse"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-gray-200" />
                        <div className="flex-1 space-y-2">
                          <div className="h-3 bg-gray-200 rounded w-1/3" />
                          <div className="h-2.5 bg-gray-150 rounded w-1/2" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-150 rounded w-full" />
                        <div className="h-3 bg-gray-100 rounded w-4/5" />
                      </div>
                    </div>
                  ))
                ) : currentTabActivities.length > 0 ? (
                  currentTabActivities.map((item) => {
                    if (state.activeTab === 'comments') {
                      return (
                        <ActivityCommentThread
                          key={item._id}
                          thread={item}
                          currentUser={currentUser}
                          addToast={addToast}
                        />
                      );
                    }
                    return (
                      <ActivityPostCard
                        key={item.id}
                        post={item}
                        currentUser={currentUser}
                        addToast={addToast}
                      />
                    );
                  })
                ) : (
                  // Elegant Glass Morphic Empty State Card
                  <div className="flex flex-col items-center justify-center p-8 border border-white/50 rounded-2xl bg-white/35 backdrop-blur-md text-center py-12">
                    <span className="text-2xl mb-2 animate-pulse">📁</span>
                    <h4 className="text-sm font-bold text-gray-800">
                      No activity found
                    </h4>
                    <p className="text-xs text-gray-500 mt-1 max-w-[200px] leading-relaxed font-medium">
                      Your activity logs for this tab will show up here.
                    </p>
                  </div>
                )}
              </div>
            </SettingsCard>
          </div>
        </main>
      </div>

      {/* Settings Modal Overlays */}
      <ChangePasswordModal
        isOpen={state.passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        addToast={addToast}
      />

      <BlockedAccountsModal
        isOpen={state.blockedUsersModalOpen}
        onClose={() => setBlockedUsersModalOpen(false)}
        addToast={addToast}
      />

      {/* Global Page Toasts */}
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

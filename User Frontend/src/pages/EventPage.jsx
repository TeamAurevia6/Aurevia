import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useEvents } from "../context/EventContext";
import Sidebar from '../components/Dashboard/Sidebar/Sidebar';
import MobileSidebar from '../components/Dashboard/Sidebar/MobileSidebar';
import EventHeader from "../components/event/EventHeader";
import EventListings from "../components/event/EventListings";
import Toast from "../components/Toast";
import { getCurrentUser } from '../services/authService';

export default function EventPage() {
  const {
    filteredEvents,
    registeredEvents,
    loadEvents,
    loading,
    setSearchQuery,
    setEventTypeFilter,
  } = useEvents();

  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.activeTab || "all";
  });
  const [currentUser] = useState(() => getCurrentUser());

  // Load user details and handle state updates
  useEffect(() => {
    if (location.state?.activeTab) {
      const targetTab = location.state.activeTab;
      Promise.resolve().then(() => {
        setActiveTab(targetTab);
        // Clean state in history so it doesn't persist on subsequent renders
        navigate(location.pathname, { replace: true, state: {} });
      });
    }
    // Reset search filters when entering listings
    setSearchQuery("");
    setEventTypeFilter("all");

    loadEvents();
  }, [
    loadEvents,
    setSearchQuery,
    setEventTypeFilter,
    location.state?.activeTab,
    navigate,
    location.pathname,
  ]);

  const isAlumni = currentUser?.role === "alumni";

  // Decide which events list to display
  const displayedEvents =
    activeTab === "all"
      ? filteredEvents
      : filteredEvents.filter((e) => registeredEvents.some((regEvent) => regEvent.id === e.id));

  return (
    <div className="min-h-screen bg-gray-50/80">
      {/* Mobile sidebar + top bar */}
      <MobileSidebar currentUser={currentUser} />

      <div className="flex">
        {/* Left sidebar — desktop */}
        <Sidebar currentUser={currentUser} />

        {/* Center content */}
        <div className="flex-1 min-w-0 pt-16 lg:pt-0 bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5]">
          {/* Toast Alerts System */}
          <Toast />

          <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
            {/* Top Header Section */}
            <EventHeader
              activeTab={activeTab}
              isAlumni={isAlumni}
              showSearchFilters={true}
            />

            {/* Event Listings Feed */}
            <div className="pt-2">
              <EventListings
                events={displayedEvents}
                loading={loading}
                isAlumni={isAlumni}
                isManagementView={false}
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

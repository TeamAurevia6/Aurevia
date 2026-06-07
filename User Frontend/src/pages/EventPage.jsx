import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useEvents } from "../context/EventContext";
import Sidebar from "../components/Sidebar";
import EventHeader from "../components/event/EventHeader";
import EventListings from "../components/event/EventListings";
import Toast from "../components/Toast";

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
  const [currentUser] = useState(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  });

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
    <div className="min-h-screen bg-slate-950 text-white flex">
      {/* Shared Sidebar */}
      <Sidebar />

      {/* Center content */}
      <div className="flex-grow md:pl-64 flex flex-col min-h-screen">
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
  );
}

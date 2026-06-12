import UpcomingEventsCard from './UpcomingEventsCard';
import MyEventsPreview from './MyEventsPreview';

/**
 * RightSidebar — fixed right sidebar with role-based content.
 *
 * Student: Only UpcomingEventsCard
 * Alumni:  MyEventsPreview + UpcomingEventsCard
 *
 * Props:
 *   currentUser – logged-in user object
 */
export default function RightSidebar({ currentUser }) {
	const role = currentUser?.role?.toLowerCase();

	return (
		<aside className="hidden xl:block w-75 shrink-0 sticky top-0 h-screen overflow-y-auto py-6 px-4 pr-4 space-y-4 scrollbar-hide ">
			{role === 'alumni' && <MyEventsPreview />}
			<UpcomingEventsCard />
		</aside>
	);
}

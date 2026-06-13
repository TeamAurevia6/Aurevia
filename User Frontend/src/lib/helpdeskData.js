export const HELPDESK_QUESTIONS = [
    /* ---- Common Questions ---- */
    {
        id: 'q1',
        role: 'common',
        question: 'How do I update my profile?',
        answer: 'To update your profile: \n1. Go to the Profile page from the sidebar.\n2. Click the "Edit Profile" button in the header.\n3. Update your bio, location, or basic info.\n4. You can also edit specific sections like About, Experience, and Skills using the edit icons.',
        category: 'Account'
    },
    {
        id: 'q2',
        role: 'common',
        question: 'How do I join an event?',
        answer: 'To join an event: \n1. Navigate to the Events page.\n2. Browse through "Upcoming Events".\n3. Click "View Details" on an event that interests you.\n4. Click the "Register" button. If it is an online event, the meeting link will become available once you are registered.',
        category: 'Events'
    },
    {
        id: 'q3',
        role: 'common',
        question: 'How do I report a user?',
        answer: 'If you encounter inappropriate behavior: \n1. Go to the user\'s profile or find their post/comment.\n2. Click the three-dot menu (options).\n3. Select "Report".\n4. Provide a reason for the report. Our administrators will review it within 24 hours.',
        category: 'Safety'
    },
    {
        id: 'q4',
        role: 'common',
        question: 'How does sync work?',
        answer: '"Sync" is our connection system. When you sync with someone, you become part of each other\'s professional network. You can see each other\'s private posts and start direct chats once the sync request is accepted.',
        category: 'Networking'
    },
    {
        id: 'q5',
        role: 'common',
        question: 'How do notifications work?',
        answer: 'You receive notifications for: \n- New sync requests or accepted requests.\n- Mentions or tags in posts.\n- Likes and comments on your posts.\n- Event reminders and approval updates.',
        category: 'General'
    },

    /* ---- Student Questions ---- */
    {
        id: 's1',
        role: 'student',
        question: 'How can I connect with alumni?',
        answer: 'You can connect with alumni by: \n1. Using the Search page to find alumni by industry or skills.\n2. Checking the "Alumni Suggestions" carousel on your home feed.\n3. Sending a "Sync" request to alumni you\'d like to connect with.',
        category: 'Mentorship'
    },
    {
        id: 's2',
        role: 'student',
        question: 'How can I find mentors?',
        answer: 'Look for the "Alumni" badge on profiles. Most alumni on this platform are open to mentorship. You can filter the Search results by "Alumni" and look for specific skills you want to learn.',
        category: 'Mentorship'
    },
    {
        id: 's3',
        role: 'student',
        question: 'How are alumni suggestions generated?',
        answer: 'Our smart matching algorithm analyzes your profile skills, department, and interests to suggest alumni who have walked a similar path or possess the expertise you are seeking.',
        category: 'General'
    },

    /* ---- Alumni Questions ---- */
    {
        id: 'a1',
        role: 'alumni',
        question: 'How do I create an event?',
        answer: 'To create an event: \n1. Go to the Events page.\n2. Click the "+" (Create Event) button.\n3. Fill in the title, description, date, and mode (Online/Offline).\n4. Submit for approval. Admin will review and approve your event shortly.',
        category: 'Events'
    },
    {
        id: 'a2',
        role: 'alumni',
        question: 'How do I manage My Events?',
        answer: 'Go to Events > My Events tab. Here you can see the status of your events (Pending, Approved, or Rejected). You can edit details or delete events from this dashboard.',
        category: 'Events'
    },
    {
        id: 'a3',
        role: 'alumni',
        question: 'How do I make an event live?',
        answer: 'Once an event is approved and the start time is near: \n1. Go to "My Events".\n2. Click "Go LIVE" on the approved event.\n3. For online events, provide the meeting link (Zoom/Google Meet).\n4. Participants will be notified immediately.',
        category: 'Events'
    },
    {
        id: 'a4',
        role: 'alumni',
        question: 'How do event approvals work?',
        answer: 'Every event created by alumni goes to the Admin Moderation Suite. Admins check for completeness and community guidelines. You will receive a notification once your event is approved or if it needs changes.',
        category: 'Safety'
    },
    {
        id: 'a5',
        role: 'alumni',
        question: 'How can I mentor students?',
        answer: 'By keeping your profile updated with your current designation and skills, students can find you easily. You can also post career advice or host webinars to engage with multiple students at once.',
        category: 'Mentorship'
    }
];
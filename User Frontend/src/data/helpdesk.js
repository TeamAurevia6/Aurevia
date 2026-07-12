export const helpdeskQuestions = [
  /* ---- Common Questions ---- */
  {
    id: "q1",
    role: "common",
    question: "How do I update my profile details?",
    answer:
      'To update your profile: \n1. Go to the Profile page from the sidebar.\n2. Click the "Edit Profile" button in the header.\n3. Modify your bio, location, company, or about details.\n4. You can also add or edit specific sections like Work Experience and Skills using the edit pencil icons.',
    category: "Account",
  },
  {
    id: "q2",
    role: "common",
    question: "How do I register for or join an event?",
    answer:
      'To join an event: \n1. Navigate to the Events page from the sidebar.\n2. Browse under "Upcoming Events" and click "View Details" on the desired event.\n3. Click "Register for Event".\n4. For online events, the "Join Now" link will activate exactly 30 minutes before the event starts.',
    category: "Events",
  },
  {
    id: "q3",
    role: "common",
    question: "What happens when an event has ended?",
    answer:
      'When an event date/time has passed, its status switches to "Ended". The "LIVE" badge is hidden, and registration closes. If you are the event creator, a "Delete Event" button will appear on the event card, allowing you to delete it from the system.',
    category: "Events",
  },
  {
    id: "q4",
    role: "common",
    question: "How do I connect (Sync) with other users?",
    answer:
      'To connect with someone: \n1. Visit their profile page.\n2. Click the "Sync" button.\n3. Once they accept your sync request, you will become connected. This lets you see each other\'s home feed posts, start direct chats, and exchange details.',
    category: "Networking",
  },
  {
    id: "q5",
    role: "common",
    question: "How do I start a chat/conversation?",
    answer:
      "To start a chat: \n1. Make sure you are synchronized (Synced) with the user.\n2. Go to the Messages/Chats tab in the sidebar.\n3. Select their name from your connections list.\n4. Type your message and start real-time messaging.",
    category: "Chat",
  },
  {
    id: "q6",
    role: "common",
    question: "Why is my account warned, suspended, or blocked?",
    answer:
      "Aurevia enforces community guidelines. If your content is reported, administrators can: \n- Issue a warning.\n- Suspend your account temporarily (restricts posting, commenting, and registering or creating events).\n- Block your account. If suspended, you will see warning/suspension notices on action buttons.",
    category: "Moderation",
  },
  {
    id: "q7",
    role: "common",
    question: "How do I save posts for reading later?",
    answer:
      'On any feed post, click the bookmark icon. You can access all your bookmarked posts by clicking the "Profile" icon in the sidebar and Scrolling down to Saved Posts section to review them at your convenience.',
    category: "Feed",
  },
  {
    id: "q8",
    role: "common",
    question: "How do I report inappropriate content?",
    answer:
      'If you see offensive posts, comments, or profiles: \n1. Click the options icon (three dots) on the content.\n2. Click "Report".\n3. Select a reason. Admins will review the report in the Admin Moderation Suite and take actions.',
    category: "Safety",
  },

  /* ---- Student Questions ---- */
  {
    id: "s1",
    role: "student",
    question: "How do I find alumni from specific companies?",
    answer:
      'Go to the Search page from the sidebar. You can set the Role filter to "Alumni" and search using keywords like "Google", "Microsoft", "React", or specific batches and departments to find corresponding mentors.',
    category: "Mentorship",
  },
  {
    id: "s2",
    role: "student",
    question: "How are alumni suggestions generated?",
    answer:
      "Our smart matching algorithm matches your profile skills, department, and career interests with alumni profiles in our database, displaying recommendations directly in your Home Feed suggestion panel.",
    category: "Mentorship",
  },
  {
    id: "s3",
    role: "student",
    question: "How do I see live college panel discussions?",
    answer:
      'Check the "Live Events" section at the top of your Events tab. If an approved alumni event is active, it will show a red pulsing "LIVE" badge. Registered students can click "Join Now" to access the stream link.',
    category: "Events",
  },

  /* ---- Alumni Questions ---- */
  {
    id: "a1",
    role: "alumni",
    question: "How do I submit an event for approval?",
    answer:
      'To submit an event: \n1. Navigate to Events and click "Create Event" (+).\n2. Enter the title, date/time, agenda, hosts, and select Online/Offline.\n3. For Online mode, fill in the web link.\n4. Click "Request Event Approval" to send it to the college administrators.',
    category: "Events",
  },
  {
    id: "a2",
    role: "alumni",
    question: "What do I do if my event is rejected?",
    answer:
      'If your event is rejected, you will receive a notification with the rejection reason. Open the event details page, click "Edit Event", modify the required details, and click the "Re-request Event Approval" button (active only after changes are made) to resubmit.',
    category: "Events",
  },
  {
    id: "a3",
    role: "alumni",
    question: "How do I make my event live for students?",
    answer:
      'Once the event is approved and its start time is close (within 10 minutes): \n1. Go to your Events Manager ("My Events").\n2. Open the event details.\n3. Click the "Go LIVE" button. This notifies registered students and enables their join buttons.',
    category: "Events",
  },
  {
    id: "a4",
    role: "alumni",
    question: "How do event approvals work?",
    answer:
      'All created events go to the Admin Moderation Suite for guidelines checking. You will receive notifications for "Approved" (allowing you to post or go live) or "Rejected" (requires modifications to resubmit).',
    category: "Events",
  },
  {
    id: "a5",
    role: "alumni",
    question: "How can I post jobs?",
    answer:
      "You can write articles or share job descriptions directly on the home feed. You can attach images to your posts so that synced students and other alumni can access them.",
    category: "Career",
  },
  {
    id: "a6",
    role: "alumni",
    question: "How do I share documents with students?",
    answer:
      "You can share documents directly on the chat section. You can attach images, PDFs, Documents so that synced students and other alumni can access them.",
    category: "Career",
  },
];

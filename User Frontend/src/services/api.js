/**
 * API Service — Mock API layer that resolves from lib/data.js
 *
 * In production, swap mock resolvers for real Axios calls.
 * Every helper returns { data: ... } to match Axios response shape.
 */
import { getToken } from './authService';

// ── Inline mock data (mirrors lib/data.js structures) ──────────────

const MOCK_POSTS = [
	{
		id: 1,
		userId: 'u1',
		user: {
			_id: 'u1',
			name: 'Aisha Patel',
			bio: "Software Engineer @ Google | Alumni '20",
			avatar: null,
			designation: 'Software Engineer at Google',
			isFollowed: true,
		},
		content:
			'Just wrapped up our annual alumni networking session! Incredible connecting with students passionate about tech. 🎓',
		image: null,
		likes: 142,
		comments: 28,
		createdAt: '2h ago',
	},
	{
		id: 2,
		userId: 'u2',
		user: {
			_id: 'u2',
			name: 'Rahul Sharma',
			bio: 'Final Year CS Student | Aspiring ML Engineer',
			avatar: null,
			designation: 'ML Research Intern at IIT',
			isFollowed: false,
		},
		content:
			'Looking for a mentor in Machine Learning. Anyone from the alumni network willing to guide me?',
		image: null,
		likes: 67,
		comments: 14,
		createdAt: '4h ago',
	},
	{
		id: 3,
		userId: 'u3',
		user: {
			_id: 'u3',
			name: 'Priya Nair',
			bio: "Product Manager @ Flipkart | Alumni '18",
			avatar: null,
			designation: 'Product Manager at Flipkart',
			isFollowed: true,
		},
		content:
			'Hosting a virtual career guidance session this Friday at 5 PM. Register via the Events section!',
		image: null,
		likes: 203,
		comments: 45,
		createdAt: '6h ago',
	},
	{
		id: 4,
		userId: 'u_student_1',
		user: {
			_id: 'u_student_1',
			name: 'Alex Rivera',
			bio: 'Final Year CS | Alumni-Student Connect',
			avatar: null,
			designation: 'Final Year CSE Student',
			isFollowed: false,
		},
		content:
			"Excited to attend the upcoming Alumni Career Fair! Anyone else joining? Let's connect there. 🙌",
		image: null,
		likes: 18,
		comments: 4,
		createdAt: '3h ago',
	},
	{
		id: 5,
		userId: 'u4',
		user: {
			_id: 'u4',
			name: 'Karthik Menon',
			bio: '3rd Year ECE | Robotics Club President',
			avatar: null,
			designation: 'Robotics Engineer at ISRO',
			isFollowed: false,
		},
		content:
			'Our Robotics Club won first place at the Inter-University Hackathon! 🏆',
		image: null,
		likes: 312,
		comments: 89,
		createdAt: '1d ago',
	},
	{
		id: 6,
		userId: 'u5',
		user: {
			_id: 'u5',
			name: 'Deepa Krishnan',
			bio: "Data Scientist @ Amazon | Alumni '17",
			avatar: null,
			designation: 'Data Scientist at Amazon',
			isFollowed: true,
		},
		content:
			'Pro tip: build projects, not just courses. Kaggle, open source, and personal datasets speak louder than certifications.',
		image: null,
		likes: 445,
		comments: 112,
		createdAt: '1d ago',
	},
	{
		id: 7,
		userId: 'u_alumni_1',
		user: {
			_id: 'u_alumni_1',
			name: 'Dr. Sarah Chen',
			bio: 'Research Lead | AI Ethics',
			avatar: null,
			designation: 'Research Lead at DeepMind',
			isFollowed: false,
		},
		content:
			'Thrilled to announce our new research paper on responsible AI has been accepted at NeurIPS! Proud moment for our alma mater. 🎉',
		image: null,
		likes: 520,
		comments: 76,
		createdAt: '5h ago',
	},
	{
		id: 8,
		userId: 'u6',
		user: {
			_id: 'u6',
			name: 'Arjun Reddy',
			bio: 'MBA Student | Finance & Strategy',
			avatar: null,
			designation: 'MBA Student | Finance',
			isFollowed: false,
		},
		content:
			'Would love to connect with alumni in investment banking or consulting. DM me!',
		image: null,
		likes: 55,
		comments: 9,
		createdAt: '2d ago',
	},
];

const MOCK_COMMENTS = {
	1: [
		{
			_id: 'c1',
			user: { id: 'u3', name: 'Priya Nair', avatar: null },
			content: 'This was such an amazing session! Learned so much from the alumni panel.',
			createdAt: '1h ago',
			likes: 12,
			isPinned: true,
			replies: [
				{
					_id: 'r1',
					user: { id: 'u2', name: 'Rahul Sharma', avatar: null },
					content: '@Priya Nair Totally agree! The Q&A section was the highlight for me.',
					createdAt: '45m ago',
					likes: 5,
				},
			],
		},
		{
			_id: 'c2',
			user: { id: 'u5', name: 'Deepa Krishnan', avatar: null },
			content: 'Connecting with passionate students is what keeps me motivated. Great job organizing this!',
			createdAt: '50m ago',
			likes: 8,
			isPinned: false,
			replies: [],
		},
		{
			_id: 'c3',
			user: { id: 'u4', name: 'Karthik Menon', avatar: null },
			content: 'When is the next one? Would love to attend!',
			createdAt: '30m ago',
			likes: 3,
			isPinned: false,
			replies: [],
		},
	],
	2: [
		{
			_id: 'c4',
			user: { id: 'u1', name: 'Aisha Patel', avatar: null },
			content: 'Happy to mentor you! DM me with your areas of interest in ML.',
			createdAt: '3h ago',
			likes: 20,
			isPinned: true,
			replies: [
				{
					_id: 'r2',
					user: { id: 'u2', name: 'Rahul Sharma', avatar: null },
					content: '@Aisha Patel Thank you so much! Sending you a message right away! 🙏',
					createdAt: '2h ago',
					likes: 4,
				},
			],
		},
		{
			_id: 'c5',
			user: { id: 'u5', name: 'Deepa Krishnan', avatar: null },
			content: 'Also check out the ML study group on campus — they meet every Tuesday.',
			createdAt: '2h ago',
			likes: 6,
			isPinned: false,
			replies: [],
		},
	],
	3: [
		{
			_id: 'c6',
			user: { id: 'u6', name: 'Arjun Reddy', avatar: null },
			content: 'Registered! Looking forward to the career guidance session.',
			createdAt: '5h ago',
			likes: 7,
			isPinned: false,
			replies: [],
		},
	],
};

const MOCK_ALUMNI_SUGGESTIONS = [
	{
		id: 'u1',
		name: 'Aisha Patel',
		avatar: null,
		designation: 'Software Engineer at Google',
		skills: ['React', 'Node.js', 'MongoDB'],
		mutualConnections: 5,
	},
	{
		id: 'u3',
		name: 'Priya Nair',
		avatar: null,
		designation: 'Product Manager at Flipkart',
		skills: ['UI/UX', 'React'],
		mutualConnections: 8,
	},
	{
		id: 'u5',
		name: 'Deepa Krishnan',
		avatar: null,
		designation: 'Data Scientist at Amazon',
		skills: ['Python', 'Data Science', 'Java'],
		mutualConnections: 6,
	},
	{
		id: 'u7',
		name: 'Sneha Kapoor',
		avatar: null,
		designation: 'UX Designer at Adobe',
		skills: ['UI/UX', 'React'],
		mutualConnections: 4,
	},
	{
		id: 'u9',
		name: 'Meera Iyer',
		avatar: null,
		designation: 'Full-Stack Dev at Zomato',
		skills: ['React', 'Node.js'],
		mutualConnections: 7,
	},
	{
		id: 'u11',
		name: 'Tanvi Shah',
		avatar: null,
		designation: 'Marketing Lead at Swiggy',
		skills: ['UI/UX', 'Python'],
		mutualConnections: 3,
	},
	{
		id: 'u12',
		name: 'Rohit Kumar',
		avatar: null,
		designation: 'DevOps Engineer at Infosys',
		skills: ['DevOps', 'Node.js'],
		mutualConnections: 5,
	},
	{
		id: 'u13',
		name: 'Anjali Singh',
		avatar: null,
		designation: 'Frontend Dev at Razorpay',
		skills: ['React', 'UI/UX'],
		mutualConnections: 9,
	},
];

const MOCK_PROFILE_SUGGESTIONS = [
	{
		id: 'u2',
		name: 'Rahul Sharma',
		avatar: null,
		designation: 'ML Research Intern at IIT',
		skills: ['Python', 'Data Science'],
		mutualConnections: 3,
	},
	{
		id: 'u6',
		name: 'Arjun Reddy',
		avatar: null,
		designation: 'MBA Student | Finance',
		skills: ['UI/UX'],
		mutualConnections: 1,
	},
	{
		id: 'u14',
		name: 'Suresh Iyer',
		avatar: null,
		designation: 'CS Final Year | Web Dev',
		skills: ['React', 'Node.js', 'MongoDB'],
		mutualConnections: 1,
	},
	{
		id: 'u8',
		name: 'Vivek Joshi',
		avatar: null,
		designation: '2nd Year MBA | Strategy',
		skills: ['Data Science'],
		mutualConnections: 0,
	},
	{
		id: 'u10',
		name: 'Nikhil Bose',
		avatar: null,
		designation: 'Mechanical Eng | EV Enthusiast',
		skills: ['Java', 'DevOps'],
		mutualConnections: 2,
	},
	{
		id: 'u18',
		name: 'Akash Mishra',
		avatar: null,
		designation: '2nd Year CSE | Competitive Coder',
		skills: ['Java', 'Python'],
		mutualConnections: 0,
	},
];

const MOCK_UPCOMING_EVENTS = [
	{
		id: 1,
		name: 'Alumni Career Fair 2026',
		date: 'March 15, 2026',
		time: '10:00 AM – 4:00 PM',
		location: 'Main Auditorium',
		poster: null,
	},
	{
		id: 2,
		name: 'Startup Pitch Competition',
		date: 'March 22, 2026',
		time: '2:00 PM – 6:00 PM',
		location: 'Innovation Hub',
		poster: null,
	},
	{
		id: 3,
		name: 'Tech Talk: AI in Healthcare',
		date: 'March 28, 2026',
		time: '5:00 PM – 7:00 PM',
		location: 'Virtual (Zoom)',
		poster: null,
	},
];

const MOCK_MY_EVENTS = [
	{
		id: 'my-evt-1',
		name: 'Alumni Tech Fest 2026',
		status: 'approved',
	},
	{
		id: 'my-evt-2',
		name: 'Career Mentorship Workshop',
		status: 'pending',
	},
	{
		id: 'my-evt-3',
		name: 'Industry Connect Webinar',
		status: 'approved',
	},
];

// ── Helpers ────────────────────────────────────────────────────────

function delay(ms = 400) {
	return new Promise((r) => setTimeout(r, ms));
}

function authHeaders() {
	const token = getToken();
	return token ? { Authorization: `Bearer ${token}` } : {};
}

// ── Public API (Axios-compatible shape) ────────────────────────────

const api = {
	async get(url) {
		void authHeaders(); // would be used in real calls
		await delay(300);

		// Posts
		if (url === '/api/posts' || url === '/posts') {
			return { data: MOCK_POSTS };
		}

		// Comments for a post
		const commentsMatch = url.match(/\/api\/comments\/(\d+)$|\/comments\/(\d+)$/);
		if (commentsMatch) {
			const postId = commentsMatch[1] || commentsMatch[2];
			return { data: MOCK_COMMENTS[postId] || [] };
		}

		// Suggestions
		if (url.includes('/suggestions/alumni')) {
			return { data: MOCK_ALUMNI_SUGGESTIONS };
		}
		if (url.includes('/suggestions/profiles')) {
			return { data: MOCK_PROFILE_SUGGESTIONS };
		}

		// Events
		if (url.includes('/events/upcoming')) {
			return { data: MOCK_UPCOMING_EVENTS };
		}
		if (url.includes('/events/my')) {
			return { data: MOCK_MY_EVENTS };
		}

		// User suggestions (generic)
		if (url.includes('/users/suggestions')) {
			return { data: MOCK_ALUMNI_SUGGESTIONS.slice(0, 5) };
		}

		return { data: [] };
	},

	async post(url, body) {
		void authHeaders();
		await delay(300);

		// Create comment
		if (url.includes('/comments/create')) {
			const newComment = {
				_id: `c_${Date.now()}`,
				user: {
					id: body?.userId || 'me',
					name: body?.userName || 'You',
					avatar: null,
				},
				content: body?.content || '',
				createdAt: 'Just now',
				likes: 0,
				isPinned: false,
				replies: [],
			};
			return { data: newComment };
		}

		// Like comment
		if (url.includes('/like')) {
			return { data: { success: true } };
		}

		// Report comment
		if (url.includes('/report')) {
			return { data: { success: true } };
		}

		// Connection request
		if (url.includes('/connections/request')) {
			return { data: { success: true, message: 'Sync request sent!' } };
		}

		return { data: { success: true } };
	},

	async patch(url, body) {
		void authHeaders();
		await delay(300);

		// Pin comment
		if (url.includes('/pin')) {
			return { data: { success: true } };
		}

		// Edit comment
		if (url.includes('/comments/')) {
			return {
				data: {
					success: true,
					content: body?.content || '',
				},
			};
		}

		return { data: { success: true } };
	},

	async delete(url) {
		void authHeaders();
		await delay(300);
		return { data: { success: true } };
	},
};

export default api;

import { DEFAULT_EVENTS } from "@/lib/mockEvents";

// Helper to load/save in localStorage
const getDB = (key, defaultVal) => {
  try {
    const val = localStorage.getItem(key);
    if (!val) {
      localStorage.setItem(key, JSON.stringify(defaultVal));
      return defaultVal;
    }
    return JSON.parse(val);
  } catch {
    return defaultVal;
  }
};

const setDB = (key, val) => {
  localStorage.setItem(key, JSON.stringify(val));
};

export const api = {
  events: {
    list: () => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          // Filter for only approved events to show to general public, or keep pending accessible for owners
          const approved = events.filter((e) => e.status === "approved");
          resolve(approved);
        }, 400);
      });
    },
    getById: (id) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const event = events.find((e) => e.id === id || e._id === id);
          if (event) {
            resolve(event);
          } else {
            reject(new Error("Event not found"));
          }
        }, 300);
      });
    },
    myEvents: () => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
          const my = events.filter((e) => e.creatorId === currentUser.id);
          resolve(my);
        }, 300);
      });
    },
    registered: () => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const registeredIds = getDB("aurevia_registered_events", []);
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const registeredEvents = events.filter((e) =>
            registeredIds.includes(e.id),
          );
          resolve(registeredEvents);
        }, 300);
      });
    },
    create: (payload) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

          const newEvent = {
            ...payload,
            id: `evt-${Date.now()}`,
            _id: `evt-${Date.now()}`,
            registeredCount: 0,
            creatorId: currentUser.id,
            creatorName: currentUser.name,
            status: "pending", // Pending approval
            isLive: false,
            meetingLink:
              payload.mode === "Online" ? payload.meetingLink || "" : null,
          };

          events.push(newEvent);
          setDB("aurevia_events", events);

          // Add eventCreated notification
          api.notifications.add({
            type: "eventCreated",
            message: `New event "${newEvent.title}" submitted for admin approval by ${currentUser.name}.`,
            metadata: { eventId: newEvent.id },
          });

          resolve({ success: true, event: newEvent });
        }, 500);
      });
    },
    update: (id, payload) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const index = events.findIndex((e) => e.id === id);
          if (index !== -1) {
            events[index] = {
              ...events[index],
              ...payload,
              // If mode changed to Offline, clear meetingLink
              meetingLink:
                payload.mode === "Offline"
                  ? null
                  : payload.meetingLink || events[index].meetingLink,
            };
            setDB("aurevia_events", events);
            resolve({ success: true, event: events[index] });
          } else {
            reject(new Error("Event not found"));
          }
        }, 400);
      });
    },
    goLive: (id, meetingLink) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const index = events.findIndex((e) => e.id === id);
          if (index !== -1) {
            events[index].isLive = true;
            if (events[index].mode === "Online" && meetingLink) {
              events[index].meetingLink = meetingLink;
            }
            setDB("aurevia_events", events);

            // Trigger notification
            api.notifications.add({
              type: "eventLive",
              message: `The event "${events[index].title}" is now LIVE!`,
              metadata: { eventId: events[index].id },
            });

            resolve({ success: true, event: events[index] });
          } else {
            reject(new Error("Event not found"));
          }
        }, 300);
      });
    },
    delete: (id) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const index = events.findIndex((e) => e.id === id);
          if (index !== -1) {
            events.splice(index, 1);
            setDB("aurevia_events", events);
            resolve({ success: true });
          } else {
            reject(new Error("Event not found"));
          }
        }, 300);
      });
    },
    register: (id) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const index = events.findIndex((e) => e.id === id);
          if (index === -1) {
            reject(new Error("Event not found"));
            return;
          }

          const event = events[index];
          if (event.registeredCount >= event.maxCapacity) {
            reject(new Error("Event is full"));
            return;
          }

          const registeredIds = getDB("aurevia_registered_events", []);
          if (registeredIds.includes(id)) {
            resolve({ success: true, message: "Already registered" });
            return;
          }

          registeredIds.push(id);
          setDB("aurevia_registered_events", registeredIds);

          // Increment registration count
          event.registeredCount += 1;
          setDB("aurevia_events", events);

          // Trigger notification
          api.notifications.add({
            type: "eventRegistered",
            message: `Successfully registered for "${event.title}"! See you there.`,
            metadata: { eventId: event.id },
          });

          resolve({ success: true, event });
        }, 400);
      });
    },
  },
  notifications: {
    add: (payload) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const notifications = getDB("aurevia_notifications", []);
          const newNotif = {
            id: `notif-${Date.now()}`,
            ...payload,
            read: false,
            createdAt: new Date().toISOString(),
          };
          notifications.push(newNotif);
          setDB("aurevia_notifications", notifications);
          resolve({ success: true, notification: newNotif });
        }, 100);
      });
    },
  },
};

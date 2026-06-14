/**
 * API Service — Mock API layer that resolves from lib/data.js
 *
 * In production, swap mock resolvers for real Axios calls.
 * Every helper returns { data: ... } to match Axios response shape.
 */
import { DEFAULT_EVENTS } from "../lib/mockEvents";
import { getToken } from './authService';
import { MOCK_POSTS, MOCK_COMMENTS, MOCK_MY_EVENTS, MOCK_UPCOMING_EVENTS, MOCK_PROFILE_SUGGESTIONS, MOCK_ALUMNI_SUGGESTIONS } from "@/lib/dashboardMock";
import { mockProfiles } from "../lib/mockUsers";
import { MOCK_NOTIFICATIONS } from "@/lib/mockNotifications";
import axios from 'axios';


// Chat API Axios configuration
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const chatAxios = axios.create({
	baseURL: `${API_URL}/api/chats`,
});

chatAxios.interceptors.request.use((config) => {
	const token = getToken();
	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

// ── Helpers ────────────────────────────────────────────────────────

function delay(ms = 400) {
	return new Promise((r) => setTimeout(r, ms));
}

function authHeaders() {
	const token = getToken();
	return token ? { Authorization: `Bearer ${token}` } : {};
}

const getEventEndDateTime = (event) => {
  try {
    if (!event.date) return new Date();
    let startTimeStr = '12:00 PM';
    let endTimeStr = '01:00 PM';
    if (event.time) {
      const parts = event.time.includes(' – ') ? event.time.split(' – ') : event.time.split('-');
      if (parts[0]) startTimeStr = parts[0].trim();
      if (parts[1]) {
        endTimeStr = parts[1].replace('(next day)', '').trim();
      } else {
        const startDateTime = new Date(`${event.date} ${startTimeStr}`);
        return new Date(startDateTime.getTime() + 60 * 60 * 1000);
      }
    }
    
    let eventEndDateStr = event.date;
    const crossesMidnight = (event.time && event.time.includes('(next day)')) || 
                           (startTimeStr.toLowerCase().includes('pm') && endTimeStr.toLowerCase().includes('am'));
    if (crossesMidnight) {
      const d = new Date(event.date);
      d.setDate(d.getDate() + 1);
      eventEndDateStr = d.toISOString().split('T')[0];
    }
    
    const endDateTime = new Date(`${eventEndDateStr} ${endTimeStr}`);
    if (isNaN(endDateTime.getTime())) {
      const startDateTime = new Date(`${event.date} ${startTimeStr}`);
      return new Date(startDateTime.getTime() + 2 * 60 * 60 * 1000);
    }
    return endDateTime;
  } catch {
    return new Date();
  }
};

const isEventEnded = (event) => {
  const endDateTime = getEventEndDateTime(event);
  return Date.now() > endDateTime.getTime();
};

function cleanEndedEvents() {
	try {
		const eventsStr = localStorage.getItem("aurevia_events");
		if (eventsStr) {
			const events = JSON.parse(eventsStr);
			const activeEvents = events.filter((e) => !isEventEnded(e));
			if (activeEvents.length !== events.length) {
				localStorage.setItem("aurevia_events", JSON.stringify(activeEvents));
				const regStr = localStorage.getItem("aurevia_registered_events");
				if (regStr) {
					const registeredIds = JSON.parse(regStr);
					const activeIds = registeredIds.filter(id => activeEvents.some(ae => ae.id === id));
					localStorage.setItem("aurevia_registered_events", JSON.stringify(activeIds));
				}
			}
		}
	} catch (err) {
		console.error("cleanEndedEvents error:", err);
	}
}

const getDB = (key, defaultVal) => {
	try {
		const val = localStorage.getItem(key);
		if (!val) {
			const seeded = defaultVal.map(e => {
				if (key === "aurevia_events") {
					return { ...e, isPosted: true };
				}
				return e;
			});
			localStorage.setItem(key, JSON.stringify(seeded));
			return seeded;
		}
		const parsed = JSON.parse(val);
		if (key === "aurevia_events") {
			let modified = false;
			const updated = parsed.map(e => {
				if (e.status === "approved" && e.isPosted === undefined) {
					modified = true;
					return { ...e, isPosted: true };
				}
				return e;
			});
			if (modified) {
				localStorage.setItem(key, JSON.stringify(updated));
				return updated;
			}
		}
		return parsed;
	} catch {
		return defaultVal;
	}
};

const setDB = (key, val) => {
	localStorage.setItem(key, JSON.stringify(val));
};

function getPostById(postId) {
	// 1. Check custom posts
	const customPosts = JSON.parse(localStorage.getItem("aurevia_posts") || "[]");
	let post = customPosts.find(p => p.id.toString() === postId.toString());
	if (post) return post;

	// 2. Check mock posts
	post = MOCK_POSTS.find(p => p.id.toString() === postId.toString());
	if (post) return post;

	// 3. Check if it's a fallback post: e.g. p-fb-1-102
	if (postId.toString().startsWith("p-fb-")) {
		const parts = postId.toString().split("-");
		if (parts.length >= 4) {
			const idx = parts[2];
			const userId = parts.slice(3).join("-");
			
			// Get profile to construct post user details
			const profiles = JSON.parse(localStorage.getItem("aurevia_profiles_v2") || "[]");
			let profile = profiles.find(p => p.id.toString() === userId.toString());
			if (!profile) {
				const mockP = mockProfiles.find(p => p.id.toString() === userId.toString());
				if (mockP) {
					profile = {
						id: userId,
						name: mockP.name,
						avatar: mockP.avatar,
						bio: mockP.designation
					};
				} else {
					profile = {
						id: userId,
						name: userId === "u_student_1" ? "Alex Rivera" : (userId === "u_alumni_1" ? "Dr. Sarah Chen" : "User Name"),
						avatar: `https://i.pravatar.cc/150?u=${userId}`,
						bio: userId === "u_student_1" ? "Final Year CSE Student" : "Research Lead at DeepMind"
					};
				}
			}

			return {
				id: postId.toString(),
				userId: userId,
				user: {
					_id: userId,
					name: profile.name,
					bio: profile.bio || profile.designation || "Aurevia Network Member",
					avatar: profile.avatar,
				},
				content: idx === "1" 
					? "Excited to be a part of the Aurevia professional networking platform! Looking forward to connecting with fellow students and alumni. 🚀🎓"
					: "Networking isn't just about connecting people. It's about connecting people with people, people with ideas, and people with opportunities. Let's keep building! 🙌✨",
				likes: idx === "1" ? 24 : 42,
				comments: idx === "1" ? 3 : 8,
				createdAt: idx === "1" ? "2d ago" : "4d ago",
			};
		}
	}

	return null;
}

// ── Public API (Axios-compatible shape) ────────────────────────────

const api = {
	async get(url) {
		void authHeaders(); // would be used in real calls
		await delay(300);

		// Posts
		if (url === '/api/posts' || url === '/posts') {
			const customPosts = JSON.parse(localStorage.getItem("aurevia_posts") || "[]");
			const deletedIds = JSON.parse(localStorage.getItem("aurevia_deleted_posts") || "[]");
			const filteredMocks = MOCK_POSTS.filter(p => !deletedIds.includes(p.id.toString()) && !customPosts.some(cp => cp.id.toString() === p.id.toString()));
			const combined = [...customPosts, ...filteredMocks];
			combined.sort((a, b) => {
				if (a.isPinned && !b.isPinned) return -1;
				if (!a.isPinned && b.isPinned) return 1;
				return 0;
			});
			return { data: combined };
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

		// Notifications
		if (url === '/api/notifications') {
			const stored = localStorage.getItem('aurevia_notifications_v2');
			if (stored) {
				return { data: JSON.parse(stored) };
			}
			// Seed mock data on first access
			localStorage.setItem('aurevia_notifications_v2', JSON.stringify(MOCK_NOTIFICATIONS));
			return { data: MOCK_NOTIFICATIONS };
		}

		if (url === '/api/notifications/unread-count') {
			const stored = localStorage.getItem('aurevia_notifications_v2');
			const notifs = stored ? JSON.parse(stored) : MOCK_NOTIFICATIONS;
			const count = notifs.filter((n) => !n.isRead).length;
			return { data: { count } };
		}

		// Skills Search
		if (url.includes('/api/skills/search')) {
			const queryMatch = url.match(/[?&]q=([^&]+)/);
			const q = queryMatch ? decodeURIComponent(queryMatch[1]).toLowerCase() : '';
			const skillsDB = ["React", "React Native", "Redux", "Redux Toolkit", "Node.js", "MongoDB", "Express", "JavaScript", "TypeScript", "Python", "Data Science", "Go", "C++", "System Design", "UI/UX", "Figma", "Problem Solving"];
			const matched = skillsDB.filter(s => s.toLowerCase().includes(q));
			return { data: matched };
		}

		// Saved Posts GET
		if (url === '/api/posts/saved') {
			const savedIds = JSON.parse(localStorage.getItem("aurevia_saved_posts") || "[]");
			const savedPosts = [];
			for (const id of savedIds) {
				const post = getPostById(id);
				if (post) {
					savedPosts.push(post);
				}
			}
			return { data: savedPosts };
		}

		// Followers GET
		const followersMatch = url.match(/\/api\/users\/followers\/([^/]+)$/);
		if (followersMatch) {
			const list = [
				{
					id: "101",
					name: "Elena Rostova",
					role: "Alumni",
					designation: "Machine Learning Researcher at OpenAI",
					avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop"
				},
				{
					id: "104",
					name: "Sarah Jenkins",
					role: "Alumni",
					designation: "Senior Software Engineer @ Google",
					avatar: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&fit=crop"
				},
				{
					id: "2",
					name: "John Student",
					role: "Student",
					designation: "CS Undergraduate at SKFGI",
					avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop"
				}
			];
			return { data: list };
		}

		// Following GET
		const followingMatch = url.match(/\/api\/users\/following\/([^/]+)$/);
		if (followingMatch) {
			const list = [
				{
					id: "101",
					name: "Elena Rostova",
					role: "Alumni",
					designation: "Machine Learning Researcher at OpenAI",
					avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop"
				},
				{
					id: "108",
					name: "Marcus Vance",
					role: "Alumni",
					designation: "Product Manager at Stripe",
					avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop"
				}
			];
			return { data: list };
		}

		// Profiles
		const profileMatch = url.match(/\/api\/profile\/([^/]+)$/);
		if (profileMatch) {
			const id = profileMatch[1];
			const profiles = JSON.parse(localStorage.getItem("aurevia_profiles_v2") || "[]");
			let profile = profiles.find(p => p.id.toString() === id.toString());
			if (profile && profile.name === "User Name") {
				const mockP = mockProfiles.find(p => p.id.toString() === id.toString());
				const suggestion = [...MOCK_ALUMNI_SUGGESTIONS, ...MOCK_PROFILE_SUGGESTIONS].find(
					(p) => p.id.toString() === id.toString()
				);
				if (mockP) {
					profile.name = mockP.name;
					profile.avatar = mockP.avatar;
					profile.bio = mockP.designation;
					profile.skills = mockP.skills;
					profile.about = `Welcome to the profile of ${mockP.name}. I am a ${mockP.role} in Aurevia.`;
					profile.experiences = [
						{
							role: mockP.designation,
							company: "Aurevia Partner",
							duration: "2021 - Present",
							description: "Working in the domain of expertise."
						}
					];
					localStorage.setItem("aurevia_profiles_v2", JSON.stringify(profiles));
				} else if (suggestion) {
					profile.name = suggestion.name;
					profile.avatar = suggestion.avatar || `https://i.pravatar.cc/150?u=${id}`;
					profile.bio = suggestion.designation || "Aurevia Professional";
					profile.skills = suggestion.skills || ["React", "Node.js", "MongoDB", "Problem Solving"];
					profile.about = `Welcome to the profile of ${suggestion.name}. I am a professional member in Aurevia.`;
					profile.experiences = [
						{
							role: suggestion.designation || "Professional",
							company: "Aurevia Partner",
							duration: "2021 - Present",
							description: "Working in the domain of expertise."
						}
					];
					localStorage.setItem("aurevia_profiles_v2", JSON.stringify(profiles));
				}
			}
			if (!profile) {
				const initialized = [
					{
						id: "1",
						name: "Sarah Jenkins",
						avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
						coverImage: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&fit=crop",
						bio: "Senior Software Engineer @ Google | SKFGI Alumni",
						followers: 120,
						following: 90,
						postsCount: 32,
						about: "Full-stack developer passionate about building scalable web platforms and mentoring junior engineers. Always excited about system design and clean code.",
						experiences: [
							{
								role: "Senior Software Engineer",
								company: "Google",
								duration: "2022 - Present",
								description: "Leading frontend infrastructure design and scaling services to support millions of active users."
							},
							{
								role: "Software Engineer",
								company: "Microsoft",
								duration: "2019 - 2022",
								description: "Developed features for Azure DevOps dashboard and collaborated with cross-functional design teams."
							}
						],
						skills: ["React", "Node.js", "Go", "TypeScript", "System Design"]
					},
					{
						id: "101",
						name: "Sarah Jenkins",
						avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
						coverImage: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&fit=crop",
						bio: "Senior Software Engineer @ Google | SKFGI Alumni",
						followers: 120,
						following: 90,
						postsCount: 32,
						about: "Full-stack developer passionate about building scalable web platforms and mentoring junior engineers. Always excited about system design and clean code.",
						experiences: [
							{
								role: "Senior Software Engineer",
								company: "Google",
								duration: "2022 - Present",
								description: "Leading frontend infrastructure design and scaling services to support millions of active users."
							},
							{
								role: "Software Engineer",
								company: "Microsoft",
								duration: "2019 - 2022",
								description: "Developed features for Azure DevOps dashboard and collaborated with cross-functional design teams."
							}
						],
						skills: ["React", "Node.js", "Go", "TypeScript", "System Design"]
					},
					{
						id: "2",
						name: "John Student",
						avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop",
						coverImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&fit=crop",
						bio: "Computer Science Student @ SKFGI | Aspiring Full Stack Developer",
						followers: 85,
						following: 110,
						postsCount: 15,
						about: "Passionate student focused on learning MERN stack development, solving algorithmic problems, and exploring cloud architectures.",
						experiences: [
							{
								role: "Web Developer Intern",
								company: "Tech Solutions",
								duration: "Jun 2024 - Aug 2024",
								description: "Designed and developed responsive UI pages using React and TailwindCSS."
							}
						],
						skills: ["React", "Node.js", "MongoDB", "Express", "C++", "Problem Solving"]
					}
				];
				const currentList = profiles.length > 0 ? profiles : initialized;
				profile = currentList.find(p => p.id.toString() === id.toString());
				if (!profile) {
					const mockP = mockProfiles.find(p => p.id.toString() === id.toString());
					const suggestion = [...MOCK_ALUMNI_SUGGESTIONS, ...MOCK_PROFILE_SUGGESTIONS].find(
						(p) => p.id.toString() === id.toString()
					);
					if (mockP) {
						profile = {
							id: id.toString(),
							name: mockP.name,
							avatar: mockP.avatar,
							coverImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&fit=crop",
							bio: mockP.designation,
							followers: 120,
							following: 90,
							postsCount: 32,
							about: `Welcome to the profile of ${mockP.name}. I am a ${mockP.role} in Aurevia.`,
							experiences: [
								{
									role: mockP.designation,
									company: "Aurevia Partner",
									duration: "2021 - Present",
									description: "Working in the domain of expertise."
								}
							],
							skills: mockP.skills
						};
					} else if (suggestion) {
						profile = {
							id: id.toString(),
							name: suggestion.name,
							avatar: suggestion.avatar || `https://i.pravatar.cc/150?u=${id}`,
							coverImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&fit=crop",
							bio: suggestion.designation || "Aurevia Professional",
							followers: 120,
							following: 90,
							postsCount: 32,
							about: `Welcome to the profile of ${suggestion.name}. I am a professional member in Aurevia.`,
							experiences: [
								{
									role: suggestion.designation || "Professional",
									company: "Aurevia Partner",
									duration: "2021 - Present",
									description: "Working in the domain of expertise."
								}
							],
							skills: suggestion.skills || ["React", "Node.js", "MongoDB", "Problem Solving"]
						};
					} else {
						profile = {
							id: id.toString(),
							name: id === "u_student_1" ? "Alex Rivera" : (id === "u_alumni_1" ? "Dr. Sarah Chen" : "User Name"),
							avatar: `https://i.pravatar.cc/150?u=${id}`,
							coverImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&fit=crop",
							bio: id === "u_student_1" ? "Final Year CSE Student" : "Research Lead at DeepMind",
							followers: 120,
							following: 90,
							postsCount: 32,
							about: "Full-stack developer passionate about building scalable web platforms.",
							experiences: [
								{
									role: id === "u_student_1" ? "Final Year CSE Student" : "Research Lead",
									company: id === "u_student_1" ? "SKFGI" : "DeepMind",
									duration: "2021 - Present",
									description: "Actively working on exciting projects."
								}
							],
							skills: ["React", "Node.js", "MongoDB", "Problem Solving"]
						};
					}
					currentList.push(profile);
				}
				localStorage.setItem("aurevia_profiles_v2", JSON.stringify(currentList));
			}
			return { data: profile };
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

		// Save post
		if (url === '/api/posts/save') {
			const { postId } = body;
			const savedIds = JSON.parse(localStorage.getItem("aurevia_saved_posts") || "[]");
			if (!savedIds.includes(postId.toString())) {
				savedIds.push(postId.toString());
				localStorage.setItem("aurevia_saved_posts", JSON.stringify(savedIds));
			}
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

		// Mark all notifications as read
		if (url === '/api/notifications/mark-all-read') {
			const stored = localStorage.getItem('aurevia_notifications_v2');
			if (stored) {
				const notifs = JSON.parse(stored).map((n) => ({ ...n, isRead: true }));
				localStorage.setItem('aurevia_notifications_v2', JSON.stringify(notifs));
			}
			return { data: { success: true } };
		}

		// Clear all notifications
		if (url === '/api/notifications/clear-all') {
			localStorage.setItem('aurevia_notifications_v2', JSON.stringify([]));
			return { data: { success: true } };
		}

		// Mark single notification as read
		const markReadMatch = url.match(/\/api\/notifications\/(.+)\/read$/);
		if (markReadMatch) {
			const notifId = markReadMatch[1];
			const stored = localStorage.getItem('aurevia_notifications_v2');
			if (stored) {
				const notifs = JSON.parse(stored).map((n) =>
					n._id === notifId ? { ...n, isRead: true } : n
				);
				localStorage.setItem('aurevia_notifications_v2', JSON.stringify(notifs));
			}
			return { data: { success: true } };
		}

		// Connection respond (accept/reject)
		if (url.includes('/connections/respond')) {
			return { data: { success: true, action: body?.action } };
		}

		// Pin Post (PATCH /api/posts/:id/pin) — must come before generic /pin check
		const pinMatch = url.match(/\/api\/posts\/([^/]+)\/pin$/);
		if (pinMatch) {
			const postId = pinMatch[1];
			const customPosts = JSON.parse(localStorage.getItem("aurevia_posts") || "[]");
			const postIndex = customPosts.findIndex(p => p.id.toString() === postId.toString());
			if (postIndex !== -1) {
				customPosts.forEach(p => {
					if (p.id.toString() !== postId.toString()) p.isPinned = false;
				});
				customPosts[postIndex].isPinned = !customPosts[postIndex].isPinned;
				localStorage.setItem("aurevia_posts", JSON.stringify(customPosts));
				return { data: customPosts[postIndex] };
			} else {
				const originalPost = MOCK_POSTS.find(p => p.id.toString() === postId.toString());
				if (originalPost) {
					const newPost = { ...originalPost, isPinned: true };
					customPosts.forEach(p => p.isPinned = false);
					customPosts.push(newPost);
					localStorage.setItem("aurevia_posts", JSON.stringify(customPosts));
					return { data: newPost };
				}
			}
			return { data: { success: false } };
		}

		// Pin comment (generic — only for comment pin URLs)
		if (url.includes('/comments/') && url.includes('/pin')) {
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

		// Update Profile Section (PATCH /api/profile/update)
		if (url === '/api/profile/update') {
			const currentUser = JSON.parse(sessionStorage.getItem('user') || localStorage.getItem('user') || '{}');
			const profiles = JSON.parse(localStorage.getItem("aurevia_profiles_v2") || "[]");
			const index = profiles.findIndex(p => p.id.toString() === currentUser.id?.toString());
			if (index !== -1) {
				const { section, data } = body;
				if (section === 'about') {
					profiles[index].about = data.about;
				} else if (section === 'experience') {
					profiles[index].experiences = data.experiences;
				} else if (section === 'skills') {
					profiles[index].skills = data.skills;
				} else if (section === 'featured') {
					profiles[index].featuredItems = data.featuredItems;
				}
				localStorage.setItem("aurevia_profiles_v2", JSON.stringify(profiles));
				return { data: profiles[index] };
			}
			return { data: { success: false } };
		}

		// Edit Post Text (PATCH /api/posts/:id)
		const editPostMatch = url.match(/\/api\/posts\/([^/]+)$/);
		if (editPostMatch) {
			const postId = editPostMatch[1];
			const customPosts = JSON.parse(localStorage.getItem("aurevia_posts") || "[]");
			const postIndex = customPosts.findIndex(p => p.id.toString() === postId.toString());
			if (postIndex !== -1) {
				customPosts[postIndex] = { ...customPosts[postIndex], ...body };
				localStorage.setItem("aurevia_posts", JSON.stringify(customPosts));
				return { data: customPosts[postIndex] };
			} else {
				const originalPost = MOCK_POSTS.find(p => p.id.toString() === postId.toString());
				if (originalPost) {
					const newPost = { ...originalPost, ...body };
					customPosts.push(newPost);
					localStorage.setItem("aurevia_posts", JSON.stringify(customPosts));
					return { data: newPost };
				}
			}
			return { data: { success: false } };
		}

		// Update Profile
		const profileMatch = url.match(/\/api\/profile\/([^/]+)$/);
		if (profileMatch) {
			const id = profileMatch[1];
			const profiles = JSON.parse(localStorage.getItem("aurevia_profiles_v2") || "[]");
			const index = profiles.findIndex(p => p.id.toString() === id.toString());
			if (index !== -1) {
				profiles[index] = { ...profiles[index], ...body };
				localStorage.setItem("aurevia_profiles_v2", JSON.stringify(profiles));
				return { data: profiles[index] };
			}
			return { data: { success: false } };
		}

		return { data: { success: true } };
	},

	async delete(url) {
		void authHeaders();
		await delay(300);

		// Unsave Post (DELETE /api/posts/unsave/:id)
		const unsaveMatch = url.match(/\/api\/posts\/unsave\/([^/]+)$/);
		if (unsaveMatch) {
			const postId = unsaveMatch[1];
			const savedIds = JSON.parse(localStorage.getItem("aurevia_saved_posts") || "[]");
			const updated = savedIds.filter(id => id.toString() !== postId.toString());
			localStorage.setItem("aurevia_saved_posts", JSON.stringify(updated));
			return { data: { success: true } };
		}

		// Delete Post (DELETE /api/posts/:id)
		const deletePostMatch = url.match(/\/api\/posts\/([^/]+)$/);
		if (deletePostMatch) {
			const postId = deletePostMatch[1];
			const customPosts = JSON.parse(localStorage.getItem("aurevia_posts") || "[]");
			const updatedPosts = customPosts.filter(p => p.id.toString() !== postId.toString());
			
			const deletedMockIds = JSON.parse(localStorage.getItem("aurevia_deleted_posts") || "[]");
			deletedMockIds.push(postId);
			localStorage.setItem("aurevia_deleted_posts", JSON.stringify(deletedMockIds));
			localStorage.setItem("aurevia_posts", JSON.stringify(updatedPosts));
			return { data: { success: true } };
		}

		return { data: { success: true } };
	},

	events: {
		list: () => {
			return new Promise((resolve) => {
				setTimeout(() => {
					cleanEndedEvents();
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					// Filter for only approved and posted events to show to general public
					const approved = events.filter((e) => e.status === "approved" && e.isPosted);
					resolve(approved);
				}, 400);
			});
		},
		getById: (id) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					cleanEndedEvents();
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
					cleanEndedEvents();
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					const currentUser = JSON.parse(localStorage.getItem("user") || sessionStorage.getItem("user") || "{}");
					const my = events.filter((e) => e.creatorId === currentUser.id);
					resolve(my);
				}, 300);
			});
		},
		registered: () => {
			return new Promise((resolve) => {
				setTimeout(() => {
					cleanEndedEvents();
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
					const currentUser = JSON.parse(localStorage.getItem("user") || sessionStorage.getItem("user") || "{}");

					const newEvent = {
						...payload,
						id: `evt-${Date.now()}`,
						_id: `evt-${Date.now()}`,
						registeredCount: 0,
						creatorId: currentUser.id,
						creatorName: currentUser.name,
						status: "pending", // Pending approval
						isLive: false,
						isPosted: false, // Not posted yet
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
						events[index].liveAt = new Date().toISOString();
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
		postEvent: (id, meetingLink) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					const index = events.findIndex((e) => e.id === id);
					if (index !== -1) {
						if (events[index].mode === "Online") {
							if (!meetingLink || !meetingLink.trim().startsWith("http")) {
								reject(new Error("A valid Meeting Link URL must be provided."));
								return;
							}
							events[index].meetingLink = meetingLink;
						}
						events[index].isPosted = true;
						setDB("aurevia_events", events);
						resolve({ success: true, event: events[index] });
					} else {
						reject(new Error("Event not found"));
					}
				}, 300);
			});
		},
		simulateApprove: (id) => {
			return new Promise((resolve, reject) => {
				setTimeout(() => {
					const events = getDB("aurevia_events", DEFAULT_EVENTS);
					const index = events.findIndex((e) => e.id === id);
					if (index !== -1) {
						events[index].status = "approved";
						setDB("aurevia_events", events);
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

	chats: {
		getMessages: async (userId) => {
			const res = await chatAxios.get(`/${userId}/messages`);
			return res.data;
		},
		sendMessage: async (payload) => {
			const res = await chatAxios.post('/message', payload);
			return res.data;
		},
		markSeen: async (userId) => {
			const res = await chatAxios.patch(`/${userId}/mark-seen`);
			return res.data;
		},
		readAll: async () => {
			const res = await chatAxios.patch('/read-all');
			return res.data;
		},
		mute: async () => {
			const res = await chatAxios.patch('/mute');
			return res.data;
		},
		getConversations: async () => {
			const res = await chatAxios.get('/conversations');
			return res.data;
		},
		getUnreadCount: async () => {
			const res = await chatAxios.get('/unread-count');
			return res.data;
		},
	},
};

export default api;

export const DEFAULT_EVENTS = [
  {
    id: "evt-1",
    _id: "evt-1",
    title: "AI & PM: Navigating the Product Management Path in 2026",
    description:
      "A comprehensive panel discussion on how AI is shaping the future of product management. Learn about the skills required to stay ahead, PRD writing with LLMs, and metrics-driven decision making.",
    date: "2026-06-12",
    time: "04:00 PM – 05:30 PM",
    mode: "Online",
    location: "Online",
    bannerImage:
      "https://images.pexels.com/photos/8566472/pexels-photo-8566472.jpeg",
    registeredCount: 45,
    maxCapacity: 100,
    meetingLink: "https://meet.google.com/abc-defg-hij",
    creatorId: "u_alumni_1",
    creatorName: "Dr. Sarah Chen",
    status: "approved",
    isLive: true, // Marked live
    hosts: [
      {
        id: "u_alumni_1",
        name: "Dr. Sarah Chen",
        role: "Director of Product at Google",
        avatar: null,
      },
    ],
    speakers: [
      {
        id: "sp-1",
        name: "Deepa Krishnan",
        role: "Senior PM at Amazon",
        avatar: null,
      },
    ],
    agenda: [
      { time: "04:00 PM", description: "Welcome & introductions" },
      { time: "04:10 PM", description: "AI PM Career Path overview" },
      { time: "04:40 PM", description: "Q&A session with audience" },
      { time: "05:20 PM", description: "Closing remarks" },
    ],
  },
  {
    id: "evt-2",
    _id: "evt-2",
    title: "Hackathon Kickoff: Build for Impact SKFGI",
    description:
      "A 24-hour hackathon where student teams tackle real-world social problems with tech solutions. Alumni mentors will be available to guide groups through coding and pitching.",
    date: "2026-06-15",
    time: "09:00 AM – 09:00 AM (next day)",
    mode: "Offline",
    location: "Innovation Hub, Block C, SKFGI Campus",
    bannerImage:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80",
    registeredCount: 88,
    maxCapacity: 120,
    meetingLink: null,
    creatorId: "u_alumni_1",
    creatorName: "Dr. Sarah Chen",
    status: "approved",
    isLive: false,
    hosts: [
      {
        id: "u_alumni_1",
        name: "Dr. Sarah Chen",
        role: "Director of Product at Google",
        avatar: null,
      },
    ],
    speakers: [],
    agenda: [
      {
        time: "09:00 AM",
        description: "Opening ceremony & problem statement reveal",
      },
      { time: "09:30 AM", description: "Hacking begins" },
      { time: "06:00 PM", description: "Mid-way check-in with mentors" },
    ],
  },
  {
    id: "evt-3",
    _id: "evt-3",
    title: "Alumni Career Fair 2026",
    description:
      "Connect with over 40 companies hiring from our alumni network. Bring your resume, explore internship opportunities, and network with hiring managers in person.",
    date: "2026-06-20",
    time: "10:00 AM – 04:00 PM",
    mode: "Offline",
    location: "Main Auditorium, SKFGI Campus",
    bannerImage:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
    registeredCount: 299, // Near capacity
    maxCapacity: 300,
    meetingLink: null,
    creatorId: "alumni_2",
    creatorName: "Aisha Patel",
    status: "approved",
    isLive: false,
    hosts: [
      {
        id: "alumni_2",
        name: "Aisha Patel",
        role: "Software Engineer at Google",
        avatar: null,
      },
    ],
    speakers: [],
    agenda: [
      { time: "10:00 AM", description: "Registration & welcome" },
      { time: "11:00 AM", description: "Company booths open" },
      { time: "01:00 PM", description: "Lunch & networking" },
      { time: "02:00 PM", description: "Panel: Navigating your first job" },
    ],
  },
  {
    id: "evt-4",
    _id: "evt-4",
    title: "Tech Talk: AI in Healthcare Diagnostics",
    description:
      "Exploring how artificial intelligence is transforming diagnostics, drug discovery, and patient care. Featuring speakers from top research labs and healthcare startups.",
    date: "2026-06-05", // Past/Close to past event
    time: "05:00 PM – 07:00 PM",
    mode: "Online",
    location: "Online",
    bannerImage:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
    registeredCount: 150, // Capacity full
    maxCapacity: 150,
    meetingLink: "https://meet.google.com/xyz-pdqr-lmn",
    creatorId: "alumni_3",
    creatorName: "Sneha Kapoor",
    status: "approved",
    isLive: false,
    hosts: [
      {
        id: "alumni_3",
        name: "Sneha Kapoor",
        role: "UX Designer at Adobe",
        avatar: null,
      },
    ],
    speakers: [
      {
        id: "sp-2",
        name: "Dr. Sarah Chen",
        role: "Director of Product at Google",
        avatar: null,
      },
    ],
    agenda: [],
  },
  {
    id: "evt-5",
    _id: "evt-5",
    title: "Resume & LinkedIn Masterclass",
    description:
      "A hands-on workshop to craft a compelling resume and a standout LinkedIn profile. Tailored for final-year students and recent graduates entering the job market.",
    date: "2026-06-07", // Very soon (check deadline)
    time: "03:00 PM – 05:00 PM",
    mode: "Online",
    location: "Online",
    bannerImage:
      "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80",
    registeredCount: 65,
    maxCapacity: 200,
    meetingLink: "https://meet.google.com/abc-xyz-123",
    creatorId: "u_alumni_1",
    creatorName: "Dr. Sarah Chen",
    status: "approved",
    isLive: false,
    hosts: [
      {
        id: "u_alumni_1",
        name: "Dr. Sarah Chen",
        role: "Director of Product at Google",
        avatar: null,
      },
    ],
    speakers: [],
    agenda: [],
  },
  {
    id: "pending-evt-1",
    _id: "pending-evt-1",
    title: "Blockchain & Web3 Workshop",
    description:
      "An in-depth hands-on workshop exploring the fundamentals of blockchain technology, smart contracts, and the Web3 ecosystem. Attendees will build a basic decentralized app (dApp) from scratch.",
    date: "2026-06-25",
    time: "11:00 AM – 02:00 PM",
    mode: "Online",
    location: "Online",
    bannerImage:
      "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=800&q=80",
    registeredCount: 0,
    maxCapacity: 120,
    meetingLink: null,
    creatorId: "u_alumni_1",
    creatorName: "Dr. Sarah Chen",
    status: "pending",
    isLive: false,
    hosts: [
      {
        id: "u_alumni_1",
        name: "Dr. Sarah Chen",
        role: "Director of Product at Google",
        avatar: null,
      },
    ],
    speakers: [
      {
        id: "sp-blk-1",
        name: "Riya Deshmukh",
        role: "Web3 Architect at Polygon",
        avatar: null,
      },
    ],
    agenda: [
      { time: "11:00 AM", description: "Introduction to blockchain" },
      { time: "11:45 AM", description: "Smart contracts deep dive" },
    ],
  },
];

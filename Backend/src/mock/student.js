import { connections } from "mongoose";

export const mockStudents = [
  {
    id: "u_student_1",
    userId: "u_student_1",
    uniqueId: "STU-2024-999",
    role: "student",
    name: "Demo Student 1",
    email: "student@aurevia.com",
    profileImage: "https://i.pravatar.cc/150?u=alex",
    coverImage:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&fit=crop",
    bio: "Final Year CS | Alumni-Student Connect",
    designation: "Final Year CSE Student",
    department: "Computer Science and Engineering",
    batch: "2022-2026",
    company: "SKFGI",
    location: "Kolkata, India",
    skills: ["React", "Node.js", "MongoDB", "Problem Solving"],
    connections: ["u_alumni_1", "202", "101", "102"],
    blockedUsers: [],
    experiences: [
      {
        role: "Final Year CSE Student",
        company: "SKFGI",
        duration: "2022 - Present",
        description: "Actively working on exciting projects.",
      },
    ],
    features: [],
    isOnline: true,
    status: "active",
    hasAcceptedTerms: false,
    firstLoginAt: null,
  },
  {
    id: "2",
    userId: "2",
    uniqueId: "STU-2024-001",
    role: "student",
    name: "Demo Student 2",
    email: "student@university.edu",
    profileImage:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop",
    coverImage:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&fit=crop",
    bio: "Computer Science Student @ SKFGI | Aspiring Full Stack Developer",
    designation: "Computer Science Junior",
    department: "Computer Science and Engineering",
    batch: "2020-2024",
    company: "SKFGI",
    location: "Kolkata, India",
    skills: [
      "React",
      "Node.js",
      "MongoDB",
      "Express",
      "C++",
      "Problem Solving",
    ],
    connections: ["u_alumni_1", "101"],
    blockedUsers: [],
    experiences: [
      {
        role: "Web Developer Intern",
        company: "Tech Solutions",
        duration: "Jun 2024 - Aug 2024",
        description:
          "Designed and developed responsive UI pages using React and TailwindCSS.",
      },
    ],
    features: [],
    isOnline: true,
    status: "active",
    hasAcceptedTerms: false,
    firstLoginAt: null,
  },
];
export default mockStudents;

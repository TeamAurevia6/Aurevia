export const mockActivities = {
  u_student_1: {
    likes: [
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
        content: 'Just wrapped up our annual alumni networking session! Incredible connecting with students passionate about tech. 🎓',
        image: null,
        likes: 142,
        comments: 28,
        createdAt: '2h ago',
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
        content: 'Hosting a virtual career guidance session this Friday at 5 PM. Register via the Events section!',
        image: null,
        likes: 203,
        comments: 45,
        createdAt: '6h ago',
      }
    ],
    comments: [
      {
        _id: 'act_c1',
        postId: 1,
        postTitle: 'Just wrapped up our annual alumni networking session! Incredible connecting with students...',
        postAuthor: 'Aisha Patel',
        content: "This was an incredibly insightful session! Can't wait for the next one.",
        createdAt: '1h ago',
        likes: 3,
        user: {
          id: 'u_student_1',
          name: 'Alex Rivera'
        },
        replies: [
          {
            _id: 'act_r1',
            user: { id: 'u1', name: 'Aisha Patel', avatar: null },
            content: "Glad you found it helpful, Alex! See you at the career fair next week.",
            createdAt: '30m ago',
          }
        ]
      }
    ],
    tags: [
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
        content: 'Excited to announce our new research paper on responsible AI has been accepted at NeurIPS! Shoutout to our junior researcher @Alex Rivera for his inputs. 🎉',
        image: null,
        likes: 520,
        comments: 76,
        createdAt: '5h ago',
      }
    ],
    posts: [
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
        content: "Excited to attend the upcoming Alumni Career Fair! Anyone else joining? Let's connect there. 🙌",
        image: null,
        likes: 18,
        comments: 4,
        createdAt: '3h ago',
      }
    ]
  },
  u_alumni_1: {
    likes: [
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
        content: 'Our Robotics Club won first place at the Inter-University Hackathon! 🏆',
        image: null,
        likes: 312,
        comments: 89,
        createdAt: '1d ago',
      }
    ],
    comments: [
      {
        _id: 'act_c2',
        postId: 4,
        postTitle: 'Excited to attend the upcoming Alumni Career Fair! Anyone else joining...',
        postAuthor: 'Alex Rivera',
        content: 'Make sure to drop by the DeepMind booth! We have some exciting roles open.',
        createdAt: '2h ago',
        likes: 10,
        user: {
          id: 'u_alumni_1',
          name: 'Dr. Sarah Chen'
        },
        replies: []
      }
    ],
    tags: [],
    posts: [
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
        content: 'Thrilled to announce our new research paper on responsible AI has been accepted at NeurIPS! Proud moment for our alma mater. 🎉',
        image: null,
        likes: 520,
        comments: 76,
        createdAt: '5h ago',
      }
    ]
  }
};

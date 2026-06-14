import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getCurrentUser, isAuthenticated } from '../services/authService';
import api from '../services/api';
import useToast from '../hooks/useToast';
import Toast from '../components/shared/Toast';

// Layout & Navigation Components
import Sidebar from '../components/Dashboard/Sidebar/Sidebar';
import MobileSidebar from '../components/Dashboard/Sidebar/MobileSidebar';

// Subcomponents
import ProfileHeader from '../components/Profile/ProfileHeader';
import AboutSection from '../components/Profile/AboutSection';
import ExperienceSection from '../components/Profile/ExperienceSection';
import SkillsSection from '../components/Profile/SkillsSection';
import PostsPreview from '../components/Profile/PostsPreview';
import FeaturedSection from '../components/Profile/FeaturedSection';
import PostCard from '../components/Dashboard/Feed/PostCard';
import EditModal from '../components/Profile/EditModal';
import ExperienceModal from '../components/Profile/ExperienceModal';
import SkillsModal from '../components/Profile/SkillsModal';
import SavedPostsSection from '../components/Profile/SavedPostsSection';
import UserListModal from '../components/Profile/UserListModal';
import CommentModal from '../components/Dashboard/Comments/CommentModal';

// Icons
import { ArrowLeft } from 'lucide-react';

export default function ProfilePage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const location = useLocation();
	const { toasts, addToast, removeToast } = useToast();

	const [currentUser] = useState(() => getCurrentUser());
	const [profile, setProfile] = useState(null);
	const [loading, setLoading] = useState(true);
	
	// Modals & Forms
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [modalType, setModalType] = useState("");
	const [formData, setFormData] = useState({});

	// User list modal states (Followers/Following)
	const [userListModalOpen, setUserListModalOpen] = useState(false);
	const [userListType, setUserListType] = useState('followers');
	const [commentPost, setCommentPost] = useState(null);

	const isOwner = currentUser?.id?.toString() === id?.toString();
	const isPostsView = location.pathname.endsWith('/posts');

	// Redirect if not authenticated
	useEffect(() => {
		const token = localStorage.getItem('token') || sessionStorage.getItem('token');
		if (!token || !isAuthenticated() || !currentUser) {
			navigate('/login');
		}
	}, [currentUser, navigate]);

	// Fetch Profile Details
	useEffect(() => {
		const fetchProfile = async () => {
			setLoading(true);
			try {
				const res = await api.get(`/api/profile/${id}`);
				setProfile(res.data);
				
				// Done syncing
			} catch (err) {
				console.error('Error fetching profile:', err);
				addToast('Failed to load profile details.', 'error');
			} finally {
				setLoading(false);
			}
		};

		if (id) {
			fetchProfile();
		}
	}, [id, addToast]);

	// All Posts view specific states
	const [allUserPosts, setAllUserPosts] = useState([]);
	useEffect(() => {
		const fetchAllPosts = async () => {
			if (isPostsView && id) {
				try {
					const res = await api.get('/api/posts');
					const allPosts = res.data || [];
					const filtered = allPosts.filter(
						(p) =>
							p.userId?.toString() === id.toString() ||
							p.user?._id?.toString() === id.toString() ||
							p.user?.id?.toString() === id.toString()
					);
					
					// Seed posts if empty or pad if only 1 post
					if (filtered.length === 0 && profile) {
						setAllUserPosts([
							{
								id: `p-fb-1-${id}`,
								userId: id,
								user: {
									_id: id,
									name: profile.name,
									bio: profile.bio || "Aurevia Network Member",
									avatar: profile.avatar,
								},
								content: "Excited to be a part of the Aurevia professional networking platform! Looking forward to connecting with fellow students and alumni. 🚀🎓",
								likes: 24,
								comments: 3,
								createdAt: "2d ago",
							},
							{
								id: `p-fb-2-${id}`,
								userId: id,
								user: {
									_id: id,
									name: profile.name,
									bio: profile.bio || "Aurevia Network Member",
									avatar: profile.avatar,
								},
								content: "Networking isn't just about connecting people. It's about connecting people with people, people with ideas, and people with opportunities. Let's keep building! 🙌✨",
								likes: 42,
								comments: 8,
								createdAt: "4d ago",
							}
						]);
					} else if (filtered.length === 1 && profile) {
						setAllUserPosts([
							filtered[0],
							{
								id: `p-fb-2-${id}`,
								userId: id,
								user: {
									_id: id,
									name: profile.name,
									bio: profile.bio || "Aurevia Network Member",
									avatar: profile.avatar,
								},
								content: "Networking isn't just about connecting people. It's about connecting people with people, people with ideas, and people with opportunities. Let's keep building! 🙌✨",
								likes: 42,
								comments: 8,
								createdAt: "4d ago",
							}
						]);
					} else {
						setAllUserPosts(filtered);
					}
				} catch (err) {
					console.error('Error fetching all user posts:', err);
				}
			}
		};
		fetchAllPosts();
	}, [isPostsView, id, profile]);

	if (loading) {
		return (
			<div className="min-h-screen bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5] flex items-center justify-center">
				<div className="flex flex-col items-center gap-3">
					<div className="size-10 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin" />
					<p className="text-sm font-semibold text-gray-500">Loading Aurevia Profile...</p>
				</div>
			</div>
		);
	}

	if (!profile) {
		return (
			<div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
				<div className="bg-white rounded-3xl p-8 max-w-sm text-center shadow-md border border-gray-100">
					<h2 className="text-xl font-bold text-gray-900 mb-2">Profile Not Found</h2>
					<p className="text-sm text-gray-500 mb-6">The requested user profile does not exist or has been removed.</p>
					<button
						onClick={() => navigate('/dashboard')}
						className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-sm font-bold shadow-sm cursor-pointer"
					>
						Back to Dashboard
					</button>
				</div>
			</div>
		);
	}

	return (
    <div className="min-h-screen bg-gray-50/80">
      {/* Mobile Header Sidebar Navigation */}
      <MobileSidebar currentUser={currentUser} />

      <div className="flex">
        {/* Column 1: Left Sidebar (Desktop Fixed) */}
        <Sidebar currentUser={currentUser} />

        {/* Column 2: Center Scrollable Content */}
        <main className="flex-1 min-w-0 pt-16 lg:pt-0 bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5]">
          <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
            {isPostsView ? (
              /* ──── All Posts View ──── */
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-cyan-200/40 p-5 flex items-center gap-3">
                  <button
                    onClick={() => navigate(`/profile/${id}`)}
                    className="p-2 rounded-xl text-gray-500 hover:text-cyan-600 hover:bg-cyan-50 transition-colors cursor-pointer"
                    title="Back to profile"
                  >
                    <ArrowLeft className="size-5" />
                  </button>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      {profile.name}'s Posts
                    </h2>
                    <p className="text-xs text-gray-500">
                      Viewing all posts by {profile.name}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {allUserPosts.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                      <p className="text-sm text-gray-400">
                        No posts shared yet by this user.
                      </p>
                    </div>
                  ) : (
                    allUserPosts.map((post) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        currentUser={currentUser}
                        addToast={addToast}
                        onOpenComments={setCommentPost}
                      />
                    ))
                  )}
                </div>
              </div>
            ) : (
              /* ──── Default Profile Details View ──── */
              <>
                {/* Cover, Photo, Details, Action Buttons */}
                <ProfileHeader
                  profile={profile}
                  isOwner={isOwner}
                  onEditClick={() => {
                    setModalType("basic");
                    setIsModalOpen(true);
                  }}
                  currentUser={currentUser}
                  addToast={addToast}
                  onFollowersClick={() => {
                    setUserListType("followers");
                    setUserListModalOpen(true);
                  }}
                  onFollowingClick={() => {
                    setUserListType("following");
                    setUserListModalOpen(true);
                  }}
                />

                {/* About Me card */}
                <AboutSection
                  aboutText={profile.about}
                  isOwner={isOwner}
                  onEditClick={() => {
                    setModalType("about");
                    setIsModalOpen(true);
                  }}
                />

                {/* Responsive Featured Section (Mobile/Tablet only) */}
                <FeaturedSection
                  featuredItems={profile.featuredItems}
                  isOwner={isOwner}
                  onSave={(updatedProfile) => setProfile(updatedProfile)}
                  addToast={addToast}
                  mobile={true}
                />

                {/* Posts Section (shows 2 posts initially) */}
                <PostsPreview
                  profile={profile}
                  currentUser={currentUser}
                  addToast={addToast}
                />

                {/* Experiences card */}
                <ExperienceSection
                  experiences={profile.experiences}
                  isOwner={isOwner}
                  onEditClick={() => {
                    setModalType("experience");
                    setIsModalOpen(true);
                  }}
                />

                {/* Skills Section */}
                <SkillsSection
                  skills={profile.skills}
                  isOwner={isOwner}
                  onEditClick={() => {
                    setModalType("skills");
                    setIsModalOpen(true);
                  }}
                />

                {/* Saved Posts Section (Owner only) */}
                {isOwner && (
                  <SavedPostsSection
                    currentUser={currentUser}
                    addToast={addToast}
                  />
                )}
              </>
            )}
          </div>
        </main>

        {/* Column 3: Right Sidebar (Featured Section - Fixed) */}
        <FeaturedSection
          featuredItems={profile.featuredItems}
          isOwner={isOwner}
          onSave={(updatedProfile) => setProfile(updatedProfile)}
          addToast={addToast}
        />
      </div>

      {/* ──── New Edit Modals ──── */}
      <EditModal
        isOpen={isModalOpen && (modalType === "about" || modalType === "basic")}
        onClose={() => setIsModalOpen(false)}
        mode={modalType}
        profile={profile}
        onSave={(updatedProfile) => setProfile(updatedProfile)}
        addToast={addToast}
      />

      <ExperienceModal
        isOpen={isModalOpen && modalType === "experience"}
        onClose={() => setIsModalOpen(false)}
        initialExperiences={profile.experiences || []}
        onSave={(updatedProfile) => setProfile(updatedProfile)}
        addToast={addToast}
      />

      <SkillsModal
        isOpen={isModalOpen && modalType === "skills"}
        onClose={() => setIsModalOpen(false)}
        initialSkills={profile.skills || []}
        onSave={(updatedProfile) => setProfile(updatedProfile)}
        addToast={addToast}
      />

      <UserListModal
        isOpen={userListModalOpen}
        onClose={() => setUserListModalOpen(false)}
        userId={id}
        type={userListType}
        addToast={addToast}
      />

      {commentPost && (
        <CommentModal
          post={commentPost}
          currentUser={currentUser}
          onClose={() => setCommentPost(null)}
          addToast={addToast}
        />
      )}

      {/* Global toasts handler */}
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

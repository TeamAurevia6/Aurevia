import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Loader2, AlertCircle } from 'lucide-react';
import CreatePostHeader from '@/components/CreatePost/CreatePostHeader';
import PostInput from '@/components/CreatePost/PostInput';
import MediaUpload from '@/components/CreatePost/MediaUpload';
import TagUsers from '@/components/CreatePost/TagUsers';
import SchedulePost from '@/components/CreatePost/SchedulePost';
import PreviewPanel from '@/components/CreatePost/PreviewPanel';
import ConfirmModal from '@/components/CreatePost/ConfirmModal';
import { getCurrentUser, isAuthenticated } from '../services/authService';
import Sidebar from '../components/Dashboard/Sidebar/Sidebar';
import MobileSidebar from '../components/Dashboard/Sidebar/MobileSidebar';
import { saveActivity } from '../services/sharedStateService';
import { toast } from 'sonner';

export default function CreatePostPage() {
	const navigate = useNavigate();
	const user = getCurrentUser();

	/* Form State */
	const [content, setContent] = useState('');
	const [images, setImages] = useState([]);
	const [video, setVideo] = useState(null);
	const [visibility, setVisibility] = useState('public');
	const [taggedUsers, setTaggedUsers] = useState([]);
	const [isScheduled, setIsScheduled] = useState(false);
	const [scheduledAt, setScheduledAt] = useState(null);

	/* UI State */
	const [error, setError] = useState('');
	const [submitting, setSubmitting] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [pendingPath, setPendingPath] = useState(null);

	// Mock check for existing queued post
	const [hasQueuedPost] = useState(() => {
		try {
			const posts = JSON.parse(localStorage.getItem('aurevia_posts') || '[]');
			if (posts.some(p => p.isScheduled)) return true;
		} catch (e) {}
		const user = JSON.parse(localStorage.getItem('ac_user') || '{}');
		return !!user.hasScheduledPost;
	});

	const hasChanges = content.trim() || images.length > 0 || video;

	useEffect(() => {
		const handleBeforeUnload = (e) => {
			if (hasChanges) {
				e.preventDefault();
				e.returnValue = '';
			}
		};
		window.addEventListener('beforeunload', handleBeforeUnload);
		return () =>
			window.removeEventListener('beforeunload', handleBeforeUnload);
	}, [hasChanges]);

	useEffect(() => {
		if (!hasChanges) return;

		const handleInternalNavigation = (e) => {
			const link = e.target.closest('a');
			if (
				link &&
				link.getAttribute('href') &&
				!link.getAttribute('href').startsWith('#')
			) {
				const href = link.getAttribute('href');
				const currentPath = window.location.pathname;

				if (href !== currentPath && !href.startsWith('http')) {
					e.preventDefault();
					e.stopPropagation();
					setPendingPath(href);
					setShowConfirm(true);
				}
			}
		};

		document.addEventListener('click', handleInternalNavigation, true);
		return () =>
			document.removeEventListener(
				'click',
				handleInternalNavigation,
				true,
			);
	}, [hasChanges]);

	const handleBack = () => {
		if (hasChanges) {
			setPendingPath(null);
			setShowConfirm(true);
		} else {
			navigate(-1);
		}
	};

	const handleConfirmLeave = () => {
		setShowConfirm(false);
		if (pendingPath) {
			navigate(pendingPath);
		} else {
			navigate(-1);
		}
	};

	const handlePost = async () => {
		if (!content.trim() && images.length === 0 && !video) {
			toast.error('Please add some content to your post');
			return;
		}

		if (isScheduled && !scheduledAt) {
			setError(
				'Please select a valid date and time for your scheduled post.',
			);
			toast.error('Schedule time is required');
			return;
		}

		setSubmitting(true);
		setError('');

		try {
			const postData = {
				id: `p_${Date.now()}`,
				userId: user?.id,
				user: {
					_id: user?.id,
					id: user?.id,
					name: user?.name || 'You',
					avatar: user?.avatar,
					bio:
						user?.role === 'alumni'
							? 'Alumni Member'
							: 'Student Member',
				},
				content,
				image: images.length > 0 ? images[0].preview : null,
				likes: 0,
				comments: 0,
				createdAt: 'Just now',
				visibility,
				taggedUsers,
				isScheduled,
				scheduledAt: isScheduled ? scheduledAt : null,
			};

			// Save to activity state
			saveActivity('posts', postData);

			// If user tagged themselves (for demo purposes) or we want to simulate "being tagged"
			// In a real app, this would be handled by the backend when someone else tags you
			if (taggedUsers.some((u) => u.name === user?.name)) {
				saveActivity('tags', postData);
			}

			await new Promise((resolve) => setTimeout(resolve, 1500));

			toast.success(
				isScheduled
					? 'Post scheduled successfully!'
					: 'Post published!',
			);

			setContent('');
			setImages([]);
			setVideo(null);

			navigate('/dashboard');
		} catch (err) {
			setError('Failed to create post. Please try again.');
			setSubmitting(false);
		}
	};
	const [currentUser] = useState(() => getCurrentUser());

	// Redirect if not authenticated
	useEffect(() => {
		if (!isAuthenticated() || !currentUser) {
			navigate('/login');
		}
	}, [currentUser, navigate]);

	if (!currentUser) return null;

	return (
		<div className='min-h-screen bg-gray-50/80'>
			{/* Mobile Sidebar */}
			<MobileSidebar currentUser={currentUser} />

			<div className='flex min-h-screen'>
				{/* Desktop Sidebar */}
				<Sidebar currentUser={currentUser} />

				{/* Main Content */}
				<div className='flex-1 pt-16 lg:pt-0 bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5]'>
					<div className='fixed inset-0 -z-10' />

					<div className='mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pb-20'>
						<CreatePostHeader
							visibility={visibility}
							onVisibilityChange={setVisibility}
							onBack={handleBack}
						/>

						<div
							className='
                mt-6
                grid
                grid-cols-1
                gap-6
                lg:mt-8
                lg:gap-8
                lg:grid-cols-[minmax(0,1fr)_360px]
              '
						>
							{/* Left Content */}
							<div className='min-w-0 space-y-6'>
								{hasQueuedPost && (
									<div className='flex items-start gap-3 rounded-2xl border border-cyan-200 bg-cyan-50 p-4 text-cyan-800 animate-in fade-in slide-in-from-top-2'>
										<AlertCircle className='size-5 shrink-0 text-cyan-500 mt-0.5' />

										<p className='font-body text-sm sm:text-base lg:text-lg font-medium text-[#5B2D91] leading-relaxed'>
											You have a post already scheduled.
											Manage it in your profile before
											creating a new one.
										</p>
									</div>
								)}

								<PostInput
									content={content}
									onChange={setContent}
									user={user}
								/>

								<MediaUpload
									images={images}
									video={video}
									onImagesChange={setImages}
									onVideoChange={setVideo}
									error={error}
									onError={setError}
								/>

								<TagUsers
									taggedUsers={taggedUsers}
									onTaggedUsersChange={setTaggedUsers}
								/>

								<SchedulePost
									isScheduled={isScheduled}
									scheduledAt={scheduledAt}
									onToggle={() => {
										if (hasQueuedPost) {
											toast.error('You already have a scheduled post.');
											return;
										}
										setIsScheduled(!isScheduled);
										setError('');
									}}
									onDateTimeChange={(val) => {
										setScheduledAt(val);
										setError('');
									}}
								/>

								{/* Mobile + Tablet Post Button */}
								<div className='lg:hidden'>
									<button
										onClick={handlePost}
										disabled={
											submitting ||
											!hasChanges ||
											(isScheduled && !scheduledAt)
										}
										className='
                      flex
                      w-full
                      items-center
                      justify-center
                      gap-2
                      rounded-xl
                      bg-linear-to-r
                      from-[#5B2D91]
                      via-[#4F7DF3]
                      to-[#34D6E8]
                      py-4
                      text-sm
                      sm:text-base
                      font-bold
                      text-white
                      shadow-xl
                      shadow-cyan-200/50
                      transition-all
                      duration-300
                      hover:scale-[1.02]
                      hover:shadow-2xl
                      active:scale-[0.98]
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    '
									>
										{submitting ? (
											<>
												<Loader2 className='size-5 animate-spin' />
												Posting...
											</>
										) : (
											<>
												<Send className='size-5' />
												{isScheduled
													? 'Schedule Post'
													: 'Post Now'}
											</>
										)}
									</button>
								</div>
							</div>

							{/* Desktop Right Panel */}
							<div className='hidden lg:block'>
								<div className='sticky top-6 space-y-6'>
									<PreviewPanel
										content={content}
										images={images}
										video={video}
										visibility={visibility}
										taggedUsers={taggedUsers}
										user={user}
									/>

									<button
										onClick={handlePost}
										disabled={
											submitting ||
											!hasChanges ||
											(isScheduled && !scheduledAt)
										}
										className='
                      flex
                      w-full
                      items-center
                      justify-center
                      gap-2
                      rounded-xl
                      bg-linear-to-r
                      from-[#5B2D91]
                      via-[#4F7DF3]
                      to-[#34D6E8]
                      py-4
                      text-base
                      font-bold
                      text-white
                      shadow-xl
                      shadow-cyan-200/50
                      transition-all
                      duration-300
                      hover:scale-[1.02]
                      hover:shadow-2xl
                      active:scale-[0.98]
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    '
									>
										{submitting ? (
											<>
												<Loader2 className='size-5 animate-spin' />
												Posting...
											</>
										) : (
											<>
												<Send className='size-5' />
												{isScheduled
													? 'Schedule Post'
													: 'Post Now'}
											</>
										)}
									</button>
								</div>
							</div>
						</div>

						<ConfirmModal
							open={showConfirm}
							onCancel={() => {
								setShowConfirm(false);
								setPendingPath(null);
							}}
							onLeave={handleConfirmLeave}
						/>
					</div>
				</div>
			</div>
		</div>
	);
}

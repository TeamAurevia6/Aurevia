import { useState, useEffect, useRef } from 'react';
import { useNavigate, useBlocker } from 'react-router-dom';
import { Send, Loader2 } from 'lucide-react';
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
import api from '../services/api';

const fileToBase64 = (file) => {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.readAsDataURL(file);
		reader.onload = () => resolve(reader.result);
		reader.onerror = (error) => reject(error);
	});
};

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

	/* Submit Redirect Tracking Ref */
	const isSubmitRedirectingRef = useRef(false);
	const toastShownRef = useRef(false);

	/* Schedule Confirmation Tracking */
	const [lastConfirmedSchedule, setLastConfirmedSchedule] = useState(null);
	const [hasShownScheduleToast, setHasShownScheduleToast] = useState(false);

	// Check for existing queued post in the DB
	const [hasQueuedPost, setHasQueuedPost] = useState(false);

	useEffect(() => {
		const checkScheduledPosts = async () => {
			if (!user?.id) return;
			try {
				const res = await api.get(`/api/posts?profileId=${user.id}`);
				const hasScheduled = (res.data || []).some(
					(p) => p.isScheduled && new Date(p.scheduledAt) > new Date()
				);
				setHasQueuedPost(hasScheduled);
			} catch (e) {
				console.error('Failed to check scheduled posts from DB', e);
			}
		};
		checkScheduledPosts();
	}, [user?.id]);

	/* Derived Unsaved Changes State */
	const hasUnsavedChanges = !!(
		content.trim() ||
		images.length > 0 ||
		video !== null ||
		visibility !== 'public' ||
		taggedUsers.length > 0 ||
		isScheduled ||
		scheduledAt !== null
	);

	// Browser refresh/tab close protection
	useEffect(() => {
		const handleBeforeUnload = (e) => {
			if (hasUnsavedChanges && !isSubmitRedirectingRef.current) {
				e.preventDefault();
				e.returnValue = '';
			}
		};
		window.addEventListener('beforeunload', handleBeforeUnload);
		return () =>
			window.removeEventListener('beforeunload', handleBeforeUnload);
	}, [hasUnsavedChanges]);

	// React Router navigation blocker
	const blocker = useBlocker(
		({ currentLocation, nextLocation }) =>
			hasUnsavedChanges && !isSubmitRedirectingRef.current && currentLocation.pathname !== nextLocation.pathname
	);

	useEffect(() => {
		if (blocker.state === 'blocked') {
			setShowConfirm(true);
		}
	}, [blocker.state]);

	const handleBack = () => {
		navigate(-1);
	};

	const handleConfirmLeave = () => {
		setShowConfirm(false);
		if (blocker.state === 'blocked') {
			blocker.proceed();
		}
	};

	const handleCancelLeave = () => {
		setShowConfirm(false);
		if (blocker.state === 'blocked') {
			blocker.reset();
		}
	};

	const confirmSchedule = (val, nextIsScheduled) => {
		if (nextIsScheduled && val) {
			if (val !== lastConfirmedSchedule) {
				toast.success(`Schedule confirmed for ${new Date(val).toLocaleString()}`);
				setLastConfirmedSchedule(val);
				setHasShownScheduleToast(true);
			}
		}
	};

	const handlePost = async () => {
		const currentUser = getCurrentUser();
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			toast.error('Your account is suspended. Action disabled.');
			return;
		}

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
			let imagesBase64 = [];
			if (images.length > 0) {
				try {
					imagesBase64 = await Promise.all(
						images.map((img) => fileToBase64(img.file))
					);
				} catch (e) {
					console.error('Failed to convert images to base64', e);
				}
			}
			const imageBase64 = imagesBase64.length > 0 ? imagesBase64[0] : null;

			let videoBase64 = null;
			if (video && video.file) {
				try {
					videoBase64 = await fileToBase64(video.file);
				} catch (e) {
					console.error('Failed to convert video to base64', e);
				}
			}

			const payload = {
				content,
				image: imageBase64,
				images: imagesBase64,
				video: videoBase64,
				visibility,
				taggedUsers: taggedUsers.map((u) => u.id || u.userId),
				isScheduled,
				scheduledAt: isScheduled ? scheduledAt : null,
			};

			const response = await api.post('/api/posts', payload);

			// Save to activity state
			if (response.data) {
				const postData = {
					id: response.data.id || response.data._id,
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
					content: response.data.content,
					image: response.data.image,
					images: response.data.images || [],
					video: response.data.video,
					likes: 0,
					comments: 0,
					createdAt: response.data.createdAt || 'Just now',
					visibility: response.data.visibility,
					taggedUsers: taggedUsers,
					isScheduled: response.data.isScheduled,
					scheduledAt: response.data.scheduledAt,
				};
				if (!isScheduled) {
					saveActivity('posts', postData);

					// If user tagged themselves (for demo purposes) or we want to simulate "being tagged"
					// In a real app, this would be handled by the backend when someone else tags you
					if (taggedUsers.some((u) => u.name === user?.name)) {
						saveActivity('tags', postData);
					}
				}
			}

			toast.success(
				isScheduled
					? 'Post scheduled successfully!'
					: 'Post published!',
			);

			window.dispatchEvent(new Event('aurevia_posts_change'));

			isSubmitRedirectingRef.current = true;
			setContent('');
			setImages([]);
			setVideo(null);
			setVisibility('public');
			setTaggedUsers([]);
			setIsScheduled(false);
			setScheduledAt(null);

			navigate('/dashboard');
		} catch (err) {
			console.error(err);
			setError('Failed to create post. Please try again.');
			setSubmitting(false);
		}
	};
	const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

	useEffect(() => {
		const handleUserUpdate = () => {
			setCurrentUser(getCurrentUser());
		};
		window.addEventListener('aurevia_user_updated', handleUserUpdate);
		return () => {
			window.removeEventListener('aurevia_user_updated', handleUserUpdate);
		};
	}, []);

	// Redirect if not authenticated
	useEffect(() => {
		if (!isAuthenticated() || !currentUser) {
			navigate('/login');
			return;
		}
		if (currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			if (!toastShownRef.current) {
				toast.error('Your account is suspended. Action disabled.');
				toastShownRef.current = true;
			}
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
				<div className='flex-1 pt-20 pb-6 lg:pt-4 sm:pt-20 sm:pb-6 sm:px-4 bg-linear-to-br from-[#83c8f5] via-[#eff4f9] to-[#83c8f5]'>
					<div className='fixed inset-0 -z-10' />

					<div className='mx-auto w-full max-w-7xl px-4 pb-20'>
						<CreatePostHeader
							onBack={handleBack}
						/>

						<div
							className='mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2.5fr)_minmax(320px,1fr)]
'
						>
							{/* Left Content */}
							<div className='min-w-0 space-y-6 overflow-hidden'>

								<PostInput
									visibility={visibility}
									onVisibilityChange={setVisibility}
									content={content}
									onChange={setContent}
									user={currentUser}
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
										const nextScheduled = !isScheduled;
										setIsScheduled(nextScheduled);
										setError('');
										confirmSchedule(scheduledAt, nextScheduled);
									}}
									onDateTimeChange={(val) => {
										setScheduledAt(val);
										setError('');
										confirmSchedule(val, isScheduled);
									}}
								/>

								{/* Mobile + Tablet Post Button */}
								<div className='lg:hidden'>
									<button
										onClick={handlePost}
										disabled={
											submitting ||
											!hasUnsavedChanges ||
											(isScheduled && !scheduledAt)
										}
										className='flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#5B2D91] via-[#4F7DF3] to-[#34D6E8] py-4 text-sm sm:text-base font-bold text-white shadow-xl shadow-cyan-200/50 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70'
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
							<div className='hidden lg:block min-w-0'>
								<div className='sticky top-6 space-y-6'>
									<PreviewPanel
										content={content}
										images={images}
										video={video}
										visibility={visibility}
										taggedUsers={taggedUsers}
										user={currentUser}
									/>

									<button
										onClick={handlePost}
										disabled={
											submitting ||
											!hasUnsavedChanges ||
											(isScheduled && !scheduledAt)
										}
										className='flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#5B2D91] via-[#4F7DF3] to-[#34D6E8] py-4 text-base font-bold text-white shadow-xl shadow-cyan-200/50 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70'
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
							onCancel={handleCancelLeave}
							onLeave={handleConfirmLeave}
						/>
					</div>
				</div>
			</div>
		</div>
	);
}

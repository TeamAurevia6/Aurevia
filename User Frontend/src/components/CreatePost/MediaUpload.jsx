import { useRef, useState } from 'react';
import { ImagePlus, Video, X, AlertCircle, Edit } from 'lucide-react';
import { toast } from 'sonner';
import ImageEditorModal from './ImageEditorModal';

const MAX_IMAGES = 10;

export default function MediaUpload({
	images,
	video,
	onImagesChange,
	onVideoChange,
	error,
	onError,
}) {
	const imageInputRef = useRef(null);
	const videoInputRef = useRef(null);
	const [editingImage, setEditingImage] = useState(null);

	const handleImageSelect = (e) => {
		const files = Array.from(e.target.files || []);
		if (files.length === 0) return;

		const validFiles = [];
		for (const file of files) {
			const extension = file.name.split('.').pop()?.toLowerCase();
			const isAllowedExt = ['jpg', 'jpeg', 'png', 'webp'].includes(extension);
			const isAllowedMime = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);

			if (!isAllowedExt && !isAllowedMime) {
				toast.error('Unsupported file format');
				continue;
			}

			if (file.size > 5 * 1024 * 1024) {
				toast.error('Image size must be less than 5 MB');
				continue;
			}

			validFiles.push(file);
		}

		if (validFiles.length === 0) {
			e.target.value = '';
			return;
		}

		if (images.length + validFiles.length > MAX_IMAGES) {
			toast.error(`Maximum ${MAX_IMAGES} images allowed.`);
			e.target.value = '';
			return;
		}

		const newImages = validFiles.map((file) => {
			const previewUrl = URL.createObjectURL(file);
			return {
				id: crypto.randomUUID(),
				file,
				preview: previewUrl,
				originalFile: file,
				originalPreview: previewUrl,
				editorSettings: {
					cropRatio: 'original',
					cropPercent: { x: 0, y: 0, width: 100, height: 100 },
					brightness: 100,
					contrast: 100,
					rotation: 0,
					filter: 'none',
				}
			};
		});

		onImagesChange([...images, ...newImages]);
		onError('');
		e.target.value = '';
	};

	const handleVideoSelect = (e) => {
		const file = e.target.files?.[0];
		if (!file) return;

		const extension = file.name.split('.').pop()?.toLowerCase();
		const isAllowedExt = ['mp4', 'mov', 'webm'].includes(extension);
		const isAllowedMime = ['video/mp4', 'video/quicktime', 'video/webm'].includes(file.type);

		if (!isAllowedExt && !isAllowedMime) {
			toast.error('Unsupported file format');
			e.target.value = '';
			return;
		}

		if (file.size > 100 * 1024 * 1024) {
			toast.error('Video size must be less than 100 MB');
			e.target.value = '';
			return;
		}

		onVideoChange({
			file,
			preview: URL.createObjectURL(file),
			id: crypto.randomUUID(),
		});

		onError('');
		e.target.value = '';
	};

	const removeImage = (id) => {
		const img = images.find((i) => i.id === id);

		if (img) {
			if (img.preview && img.preview.startsWith('blob:')) {
				URL.revokeObjectURL(img.preview);
			}
			if (img.originalPreview && img.originalPreview.startsWith('blob:') && img.originalPreview !== img.preview) {
				URL.revokeObjectURL(img.originalPreview);
			}
		}

		onImagesChange(
			images.filter((i) => i.id !== id)
		);
	};

	const handleSaveEditedImage = (newFile, newPreview, editorSettings) => {
		onImagesChange(
			images.map((img) => {
				if (img.id === editingImage.id) {
					if (img.preview && img.preview.startsWith('blob:') && img.preview !== img.originalPreview) {
						URL.revokeObjectURL(img.preview);
					}
					return {
						...img,
						file: newFile,
						preview: newPreview,
						editorSettings,
					};
				}
				return img;
			})
		);
	};

	const removeVideo = () => {
		if (video) {
			URL.revokeObjectURL(video.preview);
		}

		onVideoChange(null);
	};

	return (
		<div className="space-y-4">
			{/* Upload Buttons */}
			<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
				{/* Image Upload Button */}
				<button
					type="button"
					onClick={() => imageInputRef.current?.click()}
					disabled={images.length >= MAX_IMAGES}
					className="flex items-center justify-center gap-1 rounded-xl border border-cyan-100 bg-white px-4 py-2.5 text-lg font-medium shadow-sm transition-all duration-300 hover:border-cyan-200 hover:bg-cyan-50 hover:shadow-md active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 w-auto"
				>
					<ImagePlus
						className="h-4 w-4 text-cyan-500"
						strokeWidth={1.6}
					/>

					Upload Images

					{images.length > 0 && (
						<span
							className="rounded-md bg-cyan-100 px-2 py-0.5 text-[10px] font-bold text-[#5B2D91]"
						>
							{images.length}/{MAX_IMAGES}

						</span>

					)}
				</button>

				{/* Video Upload Button */}
				<button
					type="button"
					onClick={() => videoInputRef.current?.click()}
					disabled={!!video}
					className="flex w-full items-center justify-center gap-1 rounded-xl border border-cyan-100 bg-white px-4 py-2.5 text-lg font-medium shadow-sm transition-all duration-300 hover:border-cyan-200 hover:bg-cyan-50 hover:shadow-md active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
				>
					<Video
						className="h-4 w-4 text-cyan-500"
						strokeWidth={1.6}
					/>

					Upload Video
				</button>

				<input
					ref={imageInputRef}
					type="file"
					accept=".jpg,.jpeg,.png,.webp"
					multiple
					onChange={handleImageSelect}
					className="hidden"
				/>

				<input
					ref={videoInputRef}
					type="file"
					accept=".mp4,.mov,.webm"
					onChange={handleVideoSelect}
					className="hidden"
				/>
			</div>

			{/* Error */}
			{error && (
				<div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
					<AlertCircle
						className="h-4 w-4 shrink-0 text-red-500"
						strokeWidth={2}
					/>

					<p className="text-lg font-medium text-red-600">
						{error}
					</p>
				</div>
			)}

			{/* Image Grid */}
			{images.length > 0 && (
				<div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
					{images.map((img) => (
						<div
							key={img.id}
							className="group relative aspect-square overflow-hidden rounded-xl border border-cyan-100 bg-white shadow-sm"
						>
							<img
								src={img.preview}
								alt="Preview"
								className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
							/>

							{/* Edit Button on the left */}
							<button
								type="button"
								onClick={() => setEditingImage(img)}
								className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#5B2D91] text-white opacity-0 shadow-sm transition-all duration-300 group-hover:opacity-100 hover:bg-cyan-500 cursor-pointer"
								title="Edit Image"
							>
								<Edit
									className="h-3.5 w-3.5"
									strokeWidth={2.5}
								/>
							</button>

							<button
								type="button"
								onClick={() => removeImage(img.id)}
								className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#5B2D91] text-white opacity-0 shadow-sm transition-all duration-300 group-hover:opacity-100 hover:bg-red-500 cursor-pointer"
								title="Remove Image"
							>
								<X
									className="h-3.5 w-3.5"
									strokeWidth={2.5}
								/>
							</button>
						</div>
					))}
				</div>
			)}

			{/* Video Preview */}
			{video && (
				<div
					className="group relative overflow-hidden rounded-2xl border border-cyan-100 bg-white shadow-sm"
				>
					<video
						src={video.preview}
						className="max-h-60 w-full object-cover"
						controls
					/>

					<button
						type="button"
						onClick={removeVideo}
						className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#5B2D91] text-white opacity-0 shadow-lg transition-all duration-300 group-hover:opacity-100 hover:bg-red-500"
					>
						<X
							className="h-4 w-4"
							strokeWidth={2.5}
						/>
					</button>
				</div>
			)}
			<ImageEditorModal
				isOpen={!!editingImage}
				onClose={() => setEditingImage(null)}
				image={editingImage}
				onSave={handleSaveEditedImage}
			/>
		</div>
	);
}
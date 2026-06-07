import { useRef } from 'react';
import { ImagePlus, Video, X, AlertCircle } from 'lucide-react';

const MAX_IMAGES = 10;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

const IMAGE_TYPES = [
	'image/jpeg',
	'image/png',
	'image/svg+xml',
];

const VIDEO_TYPES = ['video/mp4'];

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

	const handleImageSelect = (e) => {
		const files = Array.from(e.target.files || []);

		const validFiles = files.filter((f) =>
			IMAGE_TYPES.includes(f.type)
		);

		if (images.length + validFiles.length > MAX_IMAGES) {
			onError(`Maximum ${MAX_IMAGES} images allowed.`);
			e.target.value = '';
			return;
		}

		const newImages = validFiles.map((file) => ({
			file,
			preview: URL.createObjectURL(file),
			id: crypto.randomUUID(),
		}));

		onImagesChange([...images, ...newImages]);
		onError('');
		e.target.value = '';
	};

	const handleVideoSelect = (e) => {
		const file = e.target.files?.[0];

		if (!file) return;

		if (!VIDEO_TYPES.includes(file.type)) {
			onError('Only .mp4 video files are allowed.');
			e.target.value = '';
			return;
		}

		if (file.size > MAX_VIDEO_SIZE) {
			onError('Video must be under 100MB.');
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
			URL.revokeObjectURL(img.preview);
		}

		onImagesChange(
			images.filter((i) => i.id !== id)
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
			<div className="flex flex-wrap gap-3">
				<button
					type="button"
					onClick={() => imageInputRef.current?.click()}
					disabled={images.length >= MAX_IMAGES}
					className="
            flex items-center gap-2
            rounded-xl
            border border-cyan-100
            bg-white
            px-4 py-2.5
            text-lg font-medium
            text-[#5B2D91]
            shadow-sm
            transition-all duration-300
            hover:border-cyan-200
            hover:bg-cyan-50
            hover:shadow-md
            active:scale-[0.97]
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
				>
					<ImagePlus
						className="h-4 w-4 text-cyan-500"
						strokeWidth={1.8}
					/>

					Upload Images

					{images.length > 0 && (
						<span
							className="
                rounded-md
                bg-cyan-100
                px-2 py-0.5
                text-[10px]
                font-bold
                text-[#5B2D91]
              "
						>
							{images.length}/{MAX_IMAGES}
						</span>
					)}
				</button>

				<button
					type="button"
					onClick={() => videoInputRef.current?.click()}
					disabled={!!video}
					className="
            flex items-center gap-2
            rounded-xl
            border border-cyan-100
            bg-white
            px-4 py-2.5
            text-lg font-medium
            text-[#5B2D91]
            shadow-sm
            transition-all duration-300
            hover:border-cyan-200
            hover:bg-cyan-50
            hover:shadow-md
            active:scale-[0.97]
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
				>
					<Video
						className="h-4 w-4 text-cyan-500"
						strokeWidth={1.8}
					/>

					Upload Video
				</button>

				<input
					ref={imageInputRef}
					type="file"
					accept=".jpg,.jpeg,.png,.svg"
					multiple
					onChange={handleImageSelect}
					className="hidden"
				/>

				<input
					ref={videoInputRef}
					type="file"
					accept=".mp4"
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
							className="
                group
                relative
                aspect-square
                overflow-hidden
                rounded-xl
                border border-cyan-100
                bg-white
                shadow-sm
              "
						>
							<img
								src={img.preview}
								alt="Preview"
								className="
                  h-full
                  w-full
                  object-cover
                  transition-transform
                  duration-300
                  group-hover:scale-105
                "
							/>

							<button
								type="button"
								onClick={() => removeImage(img.id)}
								className="
                  absolute
                  right-2
                  top-2
                  flex
                  h-7
                  w-7
                  items-center
                  justify-center
                  rounded-full
                  bg-[#5B2D91]
                  text-white
                  opacity-0
                  shadow-sm
                  transition-all
                  duration-300
                  group-hover:opacity-100
                  hover:bg-red-500
                "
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
					className="
            group
            relative
            overflow-hidden
            rounded-2xl
            border border-cyan-100
            bg-white
            shadow-sm
          "
				>
					<video
						src={video.preview}
						className="max-h-60 w-full object-cover"
						controls
					/>

					<button
						type="button"
						onClick={removeVideo}
						className="
              absolute
              right-3
              top-3
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-full
              bg-[#5B2D91]
              text-white
              opacity-0
              shadow-lg
              transition-all
              duration-300
              group-hover:opacity-100
              hover:bg-red-500
            "
					>
						<X
							className="h-4 w-4"
							strokeWidth={2.5}
						/>
					</button>
				</div>
			)}
		</div>
	);
}
import { Heart, MessageCircle, Share2, Globe, Lock, SquarePen } from 'lucide-react';

export default function PreviewPanel({
	content,
	images,
	video,
	visibility,
	taggedUsers,
	user,
}) {
	const hasContent =
		content.trim() || images.length > 0 || video;

	return (
		<div className="overflow-hidden rounded-2xl border border-cyan-100 bg-white shadow-lg shadow-cyan-100/40">
			{/* Aurevia Gradient Top Border */}
			<div className="h-1 w-full bg-gradient-to-r from-[#5B2D91] via-[#4F7DF3] to-[#34D6E8]" />

			{/* Header */}
			<div className="border-b border-cyan-100 px-5 py-4">
				<h3 className="text-lg font-semibold text-[#5B2D91]">
					Live Preview
				</h3>

				<p className="mt-1 text-[16px] text-cyan-500">
					How your post will look in the feed
				</p>
			</div>

			{/* Preview Content */}
			<div className="p-4">
				{hasContent ? (
					<div className="rounded-2xl border border-cyan-100 bg-white p-4 shadow-sm">
						{/* User Header */}
						<div className="flex items-center gap-3">
							<img
								src={
									user?.avatar ||
									'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&crop=face'
								}
								alt={user?.name}
								className="h-10 w-10 rounded-full object-cover ring-2 ring-cyan-100"
							/>

							<div className="min-w-0 flex-1">
								<p className="text-lg font-semibold text-[#5B2D91]">
									{user?.name || 'Your Name'}
								</p>

								<div className="flex items-center gap-1.5">
									<p className="text-lg text-cyan-500">
										{user?.role === 'alumni'
											? 'Alumni'
											: 'Student'}
									</p>

									<span className="text-cyan-300">•</span>

									<span className="flex items-center gap-1 text-[16px] text-cyan-500">
										{visibility === 'public' ? (
											<Globe
												className="h-3 w-3"
												strokeWidth={1.8}
											/>
										) : (
											<Lock
												className="h-3 w-3"
												strokeWidth={1.8}
											/>
										)}

										{visibility === 'public'
											? 'Public'
											: 'Private'}
									</span>

									<span className="text-cyan-300">•</span>

									<span className="text-[16px] text-cyan-400">
										Just now
									</span>
								</div>
							</div>
						</div>

						{/* Post Content */}
						{content.trim() && (
							<p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-slate-700">
								{content}
							</p>
						)}

						{/* Tagged Users */}
						{taggedUsers.length > 0 && (
							<p className="mt-3 text-lg text-cyan-500">
								with{' '}
								<span className="font-semibold text-[#5B2D91]">
									{taggedUsers.map((u) => u.name).join(', ')}
								</span>
							</p>
						)}

						{/* Images */}
						{images.length > 0 && (
							<div
								className={`mt-4 gap-1.5 overflow-hidden rounded-xl ${images.length === 1
									? 'grid grid-cols-1'
									: images.length === 2
										? 'grid grid-cols-2'
										: 'grid grid-cols-2'
									}`}
							>
								{images.slice(0, 4).map((img, i) => (
									<div
										key={img.id}
										className={`relative overflow-hidden rounded-lg ${images.length === 1
											? 'aspect-[16/9]'
											: images.length === 3 && i === 0
												? 'row-span-2 aspect-square'
												: 'aspect-square'
											}`}
									>
										<img
											src={img.preview}
											alt={`Preview ${i + 1}`}
											className="h-full w-full object-cover"
										/>

										{i === 3 && images.length > 4 && (
											<div className="absolute inset-0 flex items-center justify-center bg-[#5B2D91]/70">
												<span className="text-xl font-bold text-white">
													+{images.length - 4}
												</span>
											</div>
										)}
									</div>
								))}
							</div>
						)}

						{/* Video */}
						{video && (
							<div className="mt-4 overflow-hidden rounded-xl">
								<video
									src={video.preview}
									className="max-h-48 w-full rounded-xl object-cover"
									controls
								/>
							</div>
						)}

						{/* Engagement Stats */}
						<div className="mt-4 flex items-center gap-4 border-t border-cyan-100 pt-3">
							<span className="text-lg text-cyan-500">
								0 likes
							</span>

							<span className="text-lg text-cyan-500">
								0 comments
							</span>
						</div>

						{/* Action Buttons */}
						<div className="mt-2 flex items-center gap-1 border-t border-cyan-100 pt-2">
							<button
								className="
                  flex flex-1 items-center justify-center gap-2
                  rounded-lg py-2
                  text-lg font-medium
                  text-cyan-600
                  transition-all duration-200
                  hover:bg-cyan-50
                  hover:text-[#5B2D91]
                "
							>
								<Heart className="h-4 w-4" />
								Like
							</button>

							<button
								className="
                  flex flex-1 items-center justify-center gap-2
                  rounded-lg py-2
                  text-lg font-medium
                  text-cyan-600
                  transition-all duration-200
                  hover:bg-cyan-50
                  hover:text-[#5B2D91]
                "
							>
								<MessageCircle className="h-4 w-4" />
								Comment
							</button>

							<button
								className="
                  flex flex-1 items-center justify-center gap-2
                  rounded-lg py-2
                  text-lg font-medium
                  text-cyan-600
                  transition-all duration-200
                  hover:bg-cyan-50
                  hover:text-[#5B2D91]
                "
							>
								<Share2 className="h-4 w-4" />
								Share
							</button>
						</div>
					</div>
				) : (
					<div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-cyan-200 bg-cyan-50/50 py-14 text-center">
						<div className="flex h-16 w-16 items-center justify-center rounded-full bg-cyan-100">
							<span className="text-2xl"><SquarePen className="h-6 w-6" /></span>
						</div>

						<p className="mt-4 text-lg font-medium text-[#5B2D91]">
							Start writing to see a preview
						</p>

						<p className="mt-1 text-lg text-cyan-500">
							Your post preview will appear here
						</p>
					</div>
				)}
			</div>
		</div>
	);
}
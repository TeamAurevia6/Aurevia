import { useRef, useEffect, useState } from 'react';
import { Smile, ChevronDown, Globe, Lock } from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';
const VISIBILITY_OPTIONS = [
	{
		value: 'public',
		label: 'Public',
		icon: Globe,
		desc: 'Anyone can see',
	},
	{
		value: 'private',
		label: 'Private',
		icon: Lock,
		desc: 'Followers only',
	}
];

export default function PostInput({ content, onChange, user, visibility, onVisibilityChange }) {
	const textareaRef = useRef(null);
	const [showEmoji, setShowEmoji] = useState(false);
	const [dropdownOpen, setDropdownOpen] = useState(false);

	const selected = VISIBILITY_OPTIONS.find(
		(v) => v.value === visibility
	);

	useEffect(() => {
		const el = textareaRef.current;

		if (el) {
			el.style.height = 'auto';
			el.style.height = `${Math.max(140, el.scrollHeight)}px`;
		}
	}, [content]);

	const insertEmoji = (emoji) => {
		const el = textareaRef.current;

		if (!el) return;

		const start = el.selectionStart;
		const end = el.selectionEnd;

		const newContent =
			content.slice(0, start) + emoji + content.slice(end);

		onChange(newContent);

		requestAnimationFrame(() => {
			el.selectionStart = el.selectionEnd = start + emoji.length;
			el.focus();
		});

		setShowEmoji(false);
	};

	return (
		<div className="relative overflow-hidden rounded-2xl bg-white p-5 w-full max-w-full shadow-lg shadow-cyan-100/40">
			{/* Aurevia Gradient Accent */}
			<div className="absolute left-0 top-0 h-1 w-full bg-linear-to-r from-[#5B2D91] via-[#4F7DF3] to-[#34D6E8]" />

			{/* User Info */}
			{user && (
				<div className="mb-5 flex items-center justify-between">
				<div className="flex items-center gap-3">
					{user && (user.avatar || user.profileImage) ? (
						<img
							src={user.avatar || user.profileImage}
							alt={user.name}
							className="h-11 w-11 rounded-full object-cover ring-2 ring-cyan-600 shrink-0"
						/>
					) : (
						<div className="h-11 w-11 rounded-full bg-linear-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm ring-2 ring-cyan-600 shrink-0">
							{user?.name
								? user.name
										.split(' ')
										.map((w) => w[0])
										.join('')
										.slice(0, 2)
										.toUpperCase()
								: '?'}
						</div>
					)}

					<div>
						<p className="text-lg font-semibold">
							{user.name}
						</p>

						<p className="text-lg text-gray-600">
							{user.role === 'alumni' ? 'Alumni' : 'Student'}
						</p>
					</div>
				</div>
				{/* Visibility Dropdown */}
					<div className="relative">
						<button
							onClick={() => setDropdownOpen((prev) => !prev)}
							className="flex items-center gap-2 rounded-xl border border-cyan-100 bg-white px-4 py-2 text-lg font-medium shadow-sm transition-all duration-300 hover:border-cyan-200 hover:bg-cyan-50 hover:shadow-md"
						>
							<selected.icon
								className="h-4 w-4 text-cyan-500"
								strokeWidth={1.8}
							/>

							<span className="hidden sm:inline">
								{selected.label}
							</span>

							<ChevronDown
								className={`h-3.5 w-3.5 transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''
									}`}
								strokeWidth={2}
							/>
						</button>

						{dropdownOpen && (
							<>
								<div
									className="fixed inset-0 z-10"
									onClick={() => setDropdownOpen(false)}
								/>

								<div
									className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-2xl border border-cyan-100 bg-white py-2 shadow-xl shadow-cyan-200/40"
								>
									{VISIBILITY_OPTIONS.map((opt) => (
										<button
											key={opt.value}
											onClick={() => {
												onVisibilityChange(opt.value);
												setDropdownOpen(false);
											}}
											className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-all duration-200 hover:bg-cyan-50 ${visibility === opt.value
												? 'bg-cyan-50 '
												: 'text-slate-700'
												}`}
										>
											<opt.icon
												className={`h-4 w-4 ${visibility === opt.value
													? 'text-[#5B2D91]'
													: 'text-cyan-500'
													}`}
												strokeWidth={1.8}
											/>

											<div>
												<p className="font-medium">
													{opt.label}
												</p>

												<p className="text-[16px] text-gray-600">
													{opt.desc}
												</p>
											</div>
										</button>
									))}
								</div>
							</>
						)}
					</div>
					</div>
			)}

			{/* Textarea */}
			<textarea
				ref={textareaRef}
				value={content}
				onChange={(e) => onChange(e.target.value)}
				placeholder="What's on your mind? Share an update, ask a question, or celebrate a win..."
				rows={5}
				className="w-full wrap-break-word resize-none rounded-2xl border border-gray-300 bg-gray-50 p-4 text-lg leading-relaxed text-slate-700 outline-none transition-all duration-300 focus:border-cyan-300 focus:bg-cyan-100/40 focus:ring-4 focus:ring-cyan-100"
			/>

			{/* Bottom Actions */}
			<div className="relative mt-3 flex items-center justify-end">
				<button
					type="button"
					onClick={() => setShowEmoji((prev) => !prev)}
					aria-label="Add emoji"
					className="flex h-10 w-10 items-center justify-center rounded-xl text-cyan-500 transition-all duration-300 hover:bg-cyan-100 hover:text-[#5B2D91] hover:shadow-md"
				>
					<Smile className="h-4.5 w-4.5" strokeWidth={1.8} />
				</button>

				{/* Emoji Picker */}
				{showEmoji && (
					<>
						<div
							className="fixed inset-0 z-10"
							onClick={() => setShowEmoji(false)}
						/>

						<div
							className="absolute bottom-10 right-0 z-20 rounded-2xl border border-cyan-100 bg-white shadow-2xl shadow-cyan-200/30"
						>
							<EmojiPicker
								onEmojiClick={(emojiData) => insertEmoji(emojiData.emoji)}
								width={320}
								height={285}
								skinTonesDisabled
								searchDisabled
							/>
						</div>
					</>
				)}
			</div>
		</div>
	);
}
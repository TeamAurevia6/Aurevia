import { useRef, useEffect, useState } from 'react';
import { Smile } from 'lucide-react';

const EMOJI_LIST = [
	'😀',
	'😂',
	'❤️',
	'🔥',
	'👏',
	'🎉',
	'💡',
	'🚀',
	'✅',
	'👍',
	'🙌',
	'💪',
	'🎓',
	'📚',
	'💼',
	'🌟',
];

export default function PostInput({ content, onChange, user }) {
	const textareaRef = useRef(null);
	const [showEmoji, setShowEmoji] = useState(false);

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
		<div className="relative overflow-hidden rounded-2xl border border-cyan-100 bg-white p-5 shadow-lg shadow-cyan-100/40">
			{/* Aurevia Gradient Accent */}
			<div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#5B2D91] via-[#4F7DF3] to-[#34D6E8]" />

			{/* User Info */}
			{user && (
				<div className="mb-5 flex items-center gap-3">
					<img
						src={
							user.avatar ||
							'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop&crop=face'
						}
						alt={user.name}
						className="h-11 w-11 rounded-full object-cover ring-2 ring-cyan-100"
					/>

					<div>
						<p className="text-lg font-semibold text-[#5B2D91]">
							{user.name}
						</p>

						<p className="text-lg text-cyan-500">
							{user.role === 'alumni' ? 'Alumni' : 'Student'}
						</p>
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
				className="
          w-full
          resize-none
          rounded-2xl
          border
          border-cyan-100
          bg-cyan-50
          p-4
          text-lg
          leading-relaxed
          text-slate-700
          placeholder:text-cyan-400
          outline-none
          transition-all
          duration-300
          focus:border-cyan-300
          focus:bg-cyan-100/40
          focus:ring-4
          focus:ring-cyan-100
        "
			/>

			{/* Bottom Actions */}
			<div className="relative mt-3 flex items-center justify-end">
				<button
					type="button"
					onClick={() => setShowEmoji((prev) => !prev)}
					aria-label="Add emoji"
					className="
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-xl
            text-cyan-500
            transition-all
            duration-300
            hover:bg-cyan-100
            hover:text-[#5B2D91]
            hover:shadow-md
          "
				>
					<Smile className="h-[18px] w-[18px]" strokeWidth={1.8} />
				</button>

				{/* Emoji Picker */}
				{showEmoji && (
					<>
						<div
							className="fixed inset-0 z-10"
							onClick={() => setShowEmoji(false)}
						/>

						<div
							className="
                absolute
                bottom-12
                right-0
                z-20
                grid
                grid-cols-8
                gap-1
                rounded-2xl
                border
                border-cyan-100
                bg-white
                p-3
                shadow-2xl
                shadow-cyan-200/30
              "
						>
							{EMOJI_LIST.map((emoji) => (
								<button
									key={emoji}
									type="button"
									onClick={() => insertEmoji(emoji)}
									className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-lg
                    text-xl
                    transition-all
                    duration-200
                    hover:scale-125
                    hover:bg-cyan-50
                  "
								>
									{emoji}
								</button>
							))}
						</div>
					</>
				)}
			</div>
		</div>
	);
}
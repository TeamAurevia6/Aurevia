import { useState } from 'react';
import { ArrowLeft, ChevronDown, Globe, Lock } from 'lucide-react';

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
	},
];

export default function CreatePostHeader({
	visibility,
	onVisibilityChange,
	onBack,
}) {
	const [dropdownOpen, setDropdownOpen] = useState(false);

	const selected = VISIBILITY_OPTIONS.find(
		(v) => v.value === visibility
	);

	return (
		<div className="flex items-center justify-between gap-4">
			{/* Back Button */}
			<button
				onClick={onBack}
				className="
          flex h-10 w-10 items-center justify-center
          rounded-xl
          border border-cyan-100
          bg-white
          text-[#5B2D91]
          shadow-sm
          transition-all duration-300
          hover:border-cyan-200
          hover:bg-cyan-50
          hover:shadow-md
          active:scale-95
        "
				aria-label="Go back"
			>
				<ArrowLeft className="h-[18px] w-[18px]" strokeWidth={2} />
			</button>

			{/* Title */}
			<div className="flex-1 text-center">
				<h1 className="bg-gradient-to-r from-[#5B2D91] via-[#4F7DF3] to-[#34D6E8] bg-clip-text text-3xl font-bold text-transparent">
					Create Post
				</h1>

				<p className="mt-1 text-xl text-cyan-500">
					Share your thoughts with the community
				</p>
			</div>

			{/* Visibility Dropdown */}
			<div className="relative">
				<button
					onClick={() => setDropdownOpen((prev) => !prev)}
					className="
            flex items-center gap-2
            rounded-xl
            border border-cyan-100
            bg-white
            px-4 py-2
            text-lg font-medium
            text-[#5B2D91]
            shadow-sm
            transition-all duration-300
            hover:border-cyan-200
            hover:bg-cyan-50
            hover:shadow-md
          "
				>
					<selected.icon
						className="h-4 w-4 text-cyan-500"
						strokeWidth={1.8}
					/>

					<span className="hidden sm:inline">
						{selected.label}
					</span>

					<ChevronDown
						className={`h-3.5 w-3.5 text-cyan-500 transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''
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
							className="
                absolute right-0 top-full z-20 mt-2 w-56
                overflow-hidden
                rounded-2xl
                border border-cyan-100
                bg-white
                py-2
                shadow-xl shadow-cyan-200/40
              "
						>
							{VISIBILITY_OPTIONS.map((opt) => (
								<button
									key={opt.value}
									onClick={() => {
										onVisibilityChange(opt.value);
										setDropdownOpen(false);
									}}
									className={`
                    flex w-full items-center gap-3 px-4 py-3
                    text-left transition-all duration-200
                    hover:bg-cyan-50
                    ${visibility === opt.value
											? 'bg-cyan-50 text-[#5B2D91]'
											: 'text-slate-700'
										}
                  `}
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

										<p className="text-[16px] text-cyan-500">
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
	);
}
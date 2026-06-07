import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
	open,
	onCancel,
	onLeave,
}) {
	if (!open) return null;

	return (
		<div className="fixed inset-0 z-[100] flex items-center justify-center">
			{/* Backdrop */}
			<div
				className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
				onClick={onCancel}
			/>

			{/* Modal */}
			<div
				className="
          relative
          z-10
          mx-4
          w-full
          max-w-md
          overflow-hidden
          rounded-2xl
          border
          border-cyan-100
          bg-white
          shadow-2xl
          shadow-black/20
          animate-in
          fade-in
          zoom-in-95
          duration-200
        "
			>
				{/* Aurevia Gradient Bar */}
				<div className="h-1 w-full bg-gradient-to-r from-[#5B2D91] via-[#4F7DF3] to-[#34D6E8]" />

				<div className="p-6">
					{/* Close Button */}
					<button
						onClick={onCancel}
						className="
              absolute
              right-4
              top-5
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-lg
              text-cyan-500
              transition-all
              hover:bg-cyan-50
            "
					>
						<X className="h-4 w-4" strokeWidth={2} />
					</button>

					{/* Icon */}
					<div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
						<AlertTriangle
							className="h-6 w-6 text-red-500"
							strokeWidth={1.8}
						/>
					</div>

					{/* Title */}
					<h3 className="mt-4 text-lg font-bold text-[#5B2D91]">
						Unsaved Changes
					</h3>

					{/* Description */}
					<p className="mt-2 text-sm leading-relaxed text-slate-600">
						You have unsaved changes. If you leave this page now,
						your post draft will be lost.
					</p>

					{/* Buttons */}
					<div className="mt-6 flex gap-3">
						<button
							onClick={onCancel}
							className="
                flex-1
                rounded-xl
                border
                border-cyan-100
                bg-white
                py-3
                text-sm
                font-semibold
                text-[#5B2D91]
                transition-all
                hover:bg-cyan-50
              "
						>
							Stay Here
						</button>

						<button
							onClick={onLeave}
							className="
                flex-1
                rounded-xl
                bg-gradient-to-r
                from-[#5B2D91]
                via-[#4F7DF3]
                to-[#34D6E8]
                py-3
                text-sm
                font-semibold
                text-white
                shadow-lg
                transition-all
                hover:scale-[1.02]
              "
						>
							Leave Page
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
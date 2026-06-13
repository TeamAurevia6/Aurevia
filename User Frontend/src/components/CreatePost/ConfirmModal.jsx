import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
	open,
	onCancel,
	onLeave,
}) {
	const modalRef = useRef(null);

	// ESC key listener to close modal
	useEffect(() => {
		if (!open) return;

		const handleKeyDown = (e) => {
			if (e.key === 'Escape') {
				onCancel();
			}
		};

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [open, onCancel]);

	// Focus trap & focus restoration
	useEffect(() => {
		if (!open) return;

		const previousActiveElement = document.activeElement;

		// Focus the first button inside the modal on open
		const focusableElements = modalRef.current?.querySelectorAll(
			'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
		) || [];

		if (focusableElements.length > 0) {
			// Focus the primary/first interactive element (e.g. "Stay Here" button)
			focusableElements[0].focus();
		}

		const handleTabKey = (e) => {
			if (e.key !== 'Tab') return;

			const focusables = Array.from(focusableElements);
			if (focusables.length === 0) return;

			const firstElement = focusables[0];
			const lastElement = focusables[focusables.length - 1];

			if (e.shiftKey) {
				// Shift + Tab (backward)
				if (document.activeElement === firstElement) {
					lastElement.focus();
					e.preventDefault();
				}
			} else {
				// Tab (forward)
				if (document.activeElement === lastElement) {
					firstElement.focus();
					e.preventDefault();
				}
			}
		};

		window.addEventListener('keydown', handleTabKey);

		return () => {
			window.removeEventListener('keydown', handleTabKey);
			// Restore focus when the modal closes
			if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
				previousActiveElement.focus();
			}
		};
	}, [open]);

	if (!open) return null;

	return (
		<div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
			{/* Backdrop */}
			<div
				className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
				onClick={onCancel}
			/>

			{/* Modal Container */}
			<div
				ref={modalRef}
				role="dialog"
				aria-modal="true"
				aria-labelledby="confirm-modal-title"
				aria-describedby="confirm-modal-description"
				className="
          relative
          z-10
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
						aria-label="Close modal"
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
              focus:outline-hidden
              focus-visible:ring-2
              focus-visible:ring-cyan-500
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
					<h3 id="confirm-modal-title" className="mt-4 text-lg font-bold text-[#5B2D91]">
						Discard Changes?
					</h3>

					{/* Description */}
					<p id="confirm-modal-description" className="mt-2 text-sm leading-relaxed text-slate-600">
						You have unsaved changes. Are you sure you want to leave this page?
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
                focus:outline-hidden
                focus-visible:ring-2
                focus-visible:ring-cyan-500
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
                focus:outline-hidden
                focus-visible:ring-2
                focus-visible:ring-cyan-500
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
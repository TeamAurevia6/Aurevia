import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle } from 'lucide-react';

export default function ReportReasonModal({ isOpen, onClose, onSubmit, title = "Report Content" }) {
	const [reason, setReason] = useState("");
	const [customReason, setCustomReason] = useState("");
	const modalRef = useRef(null);

	const reportOptions = [
		"Harassment or Hate Speech",
		"Spam or Commercial Promotion",
		"Academic Dishonesty or Cheating",
		"Inappropriate or Abusive Language",
		"Other (Describe below)"
	];

	useEffect(() => {
		if (isOpen) {
			setReason("");
			setCustomReason("");
		}
	}, [isOpen]);

	useEffect(() => {
		const handleEscape = (e) => {
			if (e.key === 'Escape') onClose();
		};
		if (isOpen) {
			document.addEventListener('keydown', handleEscape);
		}
		return () => document.removeEventListener('keydown', handleEscape);
	}, [isOpen, onClose]);

	if (!isOpen) return null;

	const handleSubmit = (e) => {
		e.preventDefault();
		const finalReason = reason === "Other (Describe below)" ? customReason.trim() : reason;
		if (!finalReason) {
			alert("Please select or specify a reason for this report.");
			return;
		}
		onSubmit(finalReason);
		onClose();
	};

	return createPortal(
		<div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
			<div 
				ref={modalRef}
				className="bg-white border border-gray-100 rounded-2xl shadow-xl w-full max-w-md animate-in fade-in zoom-in-95 duration-200"
			>
				{/* Header */}
				<div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
					<div className="flex items-center gap-2 text-red-600">
						<AlertTriangle className="size-5" />
						<span className="font-bold text-gray-900 text-sm">{title}</span>
					</div>
					<button 
						onClick={onClose}
						className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
					>
						<X className="size-4" />
					</button>
				</div>

				{/* Body */}
				<form onSubmit={handleSubmit} className="p-5 space-y-4">
					<p className="text-xs text-gray-500 leading-relaxed">
						Please select a reason for reporting this content. Our administrators will investigate it within 24 hours.
					</p>

					{/* Radio Options */}
					<div className="space-y-2.5">
						{reportOptions.map((opt) => (
							<label key={opt} className="flex items-start gap-2.5 text-xs text-gray-700 font-medium cursor-pointer select-none">
								<input 
									type="radio" 
									name="report_reason" 
									value={opt} 
									checked={reason === opt}
									onChange={(e) => setReason(e.target.value)}
									className="mt-0.5 accent-red-600 size-3.5 shrink-0" 
								/>
								<span>{opt}</span>
							</label>
						))}
					</div>

					{/* Custom text area for "Other" reason */}
					{reason === "Other (Describe below)" && (
						<textarea
							rows={3}
							value={customReason}
							onChange={(e) => setCustomReason(e.target.value)}
							placeholder="Please detail the reason for your report here..."
							required
							className="w-full rounded-xl border border-gray-200 p-2.5 text-xs text-gray-700 placeholder:text-gray-400 focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-100 transition-all resize-none"
						/>
					)}

					{/* Actions */}
					<div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-50">
						<button
							type="button"
							onClick={onClose}
							className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
						>
							Cancel
						</button>
						<button
							type="submit"
							className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer hover:shadow-sm"
						>
							Submit Report
						</button>
					</div>
				</form>
			</div>
		</div>,
		document.body
	);
}

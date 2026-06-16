import { useState, useEffect } from 'react';
import { ShieldCheck, FileText, ChevronRight, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { getToken, updateCurrentUser } from '../../services/authService';

export default function TermsModal({ onAccept }) {
	const [agreed, setAgreed] = useState(false);
	const [loading, setLoading] = useState(false);

	// Block ESC key from closing or doing anything
	useEffect(() => {
		const handleKeyDown = (e) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				e.stopPropagation();
			}
		};
		window.addEventListener('keydown', handleKeyDown, true);
		return () => {
			window.removeEventListener('keydown', handleKeyDown, true);
		};
	}, []);

	const handleAccept = async () => {
		if (!agreed || loading) return;

		setLoading(true);
		try {
			const token = getToken();
			const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
			
			const response = await axios.patch(
				`${API_URL}/api/users/accept-terms`,
				{ accepted: true },
				{ headers: { Authorization: `Bearer ${token}` } }
			);

			if (response.data && response.data.user) {
				toast.success('Terms and conditions accepted successfully!');
				
				// Update session storage user status
				const updated = updateCurrentUser({
					hasAcceptedTerms: response.data.user.hasAcceptedTerms,
					firstLoginAt: response.data.user.firstLoginAt,
				});

				// Let parent components know and trigger page reload/state refresh
				if (onAccept) {
					onAccept(updated);
				}

				// Hard refresh page to clear modal and re-render dashboard
				window.location.reload();
			}
		} catch (error) {
			console.error('Accept terms API error:', error);
			const errMsg = error?.response?.data?.message || 'Failed to accept Terms & Conditions. Please try again.';
			toast.error(errMsg, {
				icon: <AlertTriangle className="text-red-500" />
			});
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
			{/* Modal Container */}
			<div 
				className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl border border-white/40 bg-white/75 backdrop-blur-xl shadow-2xl overflow-hidden scale-in-center"
				onClick={(e) => e.stopPropagation()} // Prevent clicking through
			>
				{/* Header */}
				<div className="flex items-center gap-3 px-6 py-5 border-b border-slate-200/50 bg-white/50">
					<div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
						<ShieldCheck className="size-6" />
					</div>
					<div>
						<h2 className="text-xl font-bold text-slate-800">Terms & Conditions</h2>
						<p className="text-xs text-slate-500">Please read and accept the terms of service to access Aurevia.</p>
					</div>
				</div>

				{/* Scrollable Terms Content */}
				<div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-sm leading-relaxed text-slate-600">
					<div className="flex items-start gap-2.5 p-3 rounded-2xl bg-indigo-50/50 border border-indigo-100 text-indigo-900 text-xs">
						<FileText className="size-5 shrink-0 text-indigo-500 mt-0.5" />
						<div>
							<strong className="font-semibold block mb-0.5">Important Update</strong>
							As part of our commitment to platform safety, all students and alumni are required to review and accept our updated Code of Conduct.
						</div>
					</div>

					<h3 className="font-semibold text-slate-800 text-base mt-2">1. Acceptance of Terms</h3>
					<p>
						Welcome to Aurevia, the official student-alumni networking platform. By accessing or using our services, you agree to comply with and be bound by the following terms and conditions. If you do not agree to these terms, you are not authorized to use the platform.
					</p>

					<h3 className="font-semibold text-slate-800 text-base">2. Code of Conduct</h3>
					<p>
						All members of the Aurevia network must communicate in a respectful, professional, and academic manner. The following actions are strictly prohibited and will result in immediate suspension:
					</p>
					<ul className="list-disc list-inside pl-2 space-y-1">
						<li>Harassment, bullying, or defamatory language targeting students, alumni, or faculty.</li>
						<li>Sharing of inappropriate material, spamming, or fraudulent job postings.</li>
						<li>Impersonating school staff, developers, or other alumni.</li>
						<li>Copying or distributing private contact information without explicit permission.</li>
					</ul>

					<h3 className="font-semibold text-slate-800 text-base">3. Alumni-Student Mentorship & Interactions</h3>
					<p>
						Aurevia facilitates career development and mentorship. While we support direct networking:
					</p>
					<ul className="list-disc list-inside pl-2 space-y-1">
						<li>Alumni volunteer their time. Students must respect schedules and response bounds.</li>
						<li>Mentoring relationships are advisory. Aurevia is not responsible for job placements or external agreements.</li>
						<li>If you witness behavior violating this code, report the user immediately via the Helpdesk interface.</li>
					</ul>

					<h3 className="font-semibold text-slate-800 text-base">4. Data Privacy & Intellectual Property</h3>
					<p>
						Your privacy is important to us. Profile info, batches, and job experience fields are visible to authenticated platform users. Chat message histories are stored on our servers for sync and moderation logs. Aurevia reserves the right to delete content violating user guidelines.
					</p>

					<h3 className="font-semibold text-slate-800 text-base">5. Account Suspension</h3>
					<p>
						Violating these guidelines results in warnings or temporary blocks. Repeat offenses trigger permanent bans. Security logs keep track of authenticated login IP records and browser user agents.
					</p>
				</div>

				{/* Footer Sticky Actions */}
				<div className="px-6 py-4 border-t border-slate-200/50 bg-white/90 backdrop-blur-md">
					<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
						{/* Checkbox */}
						<label className="flex items-center gap-3 cursor-pointer group select-none">
							<input
								type="checkbox"
								checked={agreed}
								onChange={(e) => setAgreed(e.target.checked)}
								className="size-5 rounded-md border-slate-300 text-indigo-600 focus:ring-indigo-500/20 cursor-pointer"
								disabled={loading}
							/>
							<span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors">
								I agree to the Terms & Conditions
							</span>
						</label>

						{/* Continue Button */}
						<button
							onClick={handleAccept}
							disabled={!agreed || loading}
							className="inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-50 disabled:pointer-events-none hover:shadow-lg hover:shadow-indigo-500/20 transition-all cursor-pointer"
						>
							{loading ? (
								<>
									<div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
									Accepting...
								</>
							) : (
								<>
									Continue
									<ChevronRight className="size-4" />
								</>
							)}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

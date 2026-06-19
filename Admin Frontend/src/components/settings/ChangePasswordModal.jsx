import { useState } from 'react';
import { X, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAdminSettings } from '../../context/AdminSettingsContext';
import { adminSettingsService } from '../../services/adminSettingsService';

export default function ChangePasswordModal({ isOpen, onClose }) {
	const { changePassword } = useAdminSettings();
	const [newPassword, setNewPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [showNewPassword, setShowNewPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	
	// Error & Loading states
	const [errors, setErrors] = useState([]);
	const [submitting, setSubmitting] = useState(false);

	if (!isOpen) return null;

	const handleSave = async (e) => {
		e.preventDefault();
		setErrors([]);
		
		const validationErrors = [];
		
		// 1. Check length
		if (newPassword.length < 8) {
			validationErrors.push('Password must be at least 8 characters');
		}

		// 2. Check mismatch
		if (newPassword !== confirmPassword) {
			validationErrors.push('Passwords do not match');
		}

		if (validationErrors.length > 0) {
			setErrors(validationErrors);
			return;
		}

		try {
			setSubmitting(true);
			
			// Get current settings to compare passwords
			const settings = await adminSettingsService.getSettings();
			
			// 3. Check if same as current
			if (newPassword === settings.currentPassword) {
				setErrors(['New password cannot be the same as your current password']);
				setSubmitting(false);
				return;
			}

			// Save password via context (handles toast inside context)
			const res = await changePassword(settings.currentPassword, newPassword);
			if (res.success) {
				setNewPassword('');
				setConfirmPassword('');
				onClose();
			} else {
				setErrors([res.error || 'Failed to update password']);
			}
		} catch (err) {
			setErrors(['An unexpected error occurred. Please try again.']);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm select-none">
			{/* Backdrop click to cancel */}
			<div className="absolute inset-0 cursor-default" onClick={onClose} />

			{/* Modal Box */}
			<div className="relative w-full max-w-md bg-slate-900/90 border border-white/10 backdrop-blur-2xl rounded-2xl shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
				
				{/* Top gradient glow */}
				<div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent" />

				{/* Close Button */}
				<button
					onClick={onClose}
					className="absolute right-4 top-4 p-1.5 rounded-lg bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 hover:border-white/10 transition-all cursor-pointer"
				>
					<X className="size-4" />
				</button>

				{/* Header */}
				<div className="flex items-center gap-3.5 mb-6">
					<div className="flex items-center justify-center size-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
						<Lock className="size-5" />
					</div>
					<div>
						<h3 className="text-lg font-bold text-white leading-tight">Change Password</h3>
						<p className="text-xs text-slate-400 mt-1">Update your admin password securely.</p>
					</div>
				</div>

				{/* Errors display */}
				{errors.length > 0 && (
					<div className="mb-5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs space-y-1">
						{errors.map((err, i) => (
							<div key={i} className="flex items-start gap-2">
								<AlertCircle className="size-3.5 shrink-0 mt-0.5" />
								<span className="font-semibold leading-relaxed">{err}</span>
							</div>
						))}
					</div>
				)}

				{/* Password Form */}
				<form onSubmit={handleSave} className="space-y-4">
					{/* New Password */}
					<div>
						<label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 pl-1">
							New Password
						</label>
						<div className="relative">
							<Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
							<input
								type={showNewPassword ? 'text' : 'password'}
								required
								value={newPassword}
								onChange={(e) => setNewPassword(e.target.value)}
								placeholder="Enter at least 8 characters"
								className="w-full rounded-xl border border-white/10 bg-slate-950/40 text-white placeholder:text-slate-500 pl-10 pr-10 py-3 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500/20 transition-all font-sans"
							/>
							<button
								type="button"
								onClick={() => setShowNewPassword(!showNewPassword)}
								className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
							>
								{showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
							</button>
						</div>
					</div>

					{/* Confirm Password */}
					<div>
						<label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 pl-1">
							Confirm Password
						</label>
						<div className="relative">
							<Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
							<input
								type={showConfirmPassword ? 'text' : 'password'}
								required
								value={confirmPassword}
								onChange={(e) => setConfirmPassword(e.target.value)}
								placeholder="Confirm new password"
								className="w-full rounded-xl border border-white/10 bg-slate-950/40 text-white placeholder:text-slate-500 pl-10 pr-10 py-3 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500/20 transition-all font-sans"
							/>
							<button
								type="button"
								onClick={() => setShowConfirmPassword(!showConfirmPassword)}
								className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
							>
								{showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
							</button>
						</div>
					</div>

					{/* Buttons */}
					<div className="flex items-center justify-end gap-3 mt-6 pt-2">
						<button
							type="button"
							onClick={onClose}
							className="px-4 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-all text-xs font-bold cursor-pointer"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={submitting}
							className="flex items-center justify-center px-5 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-750 text-white font-bold rounded-xl text-xs shadow-lg shadow-purple-500/20 transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
						>
							{submitting ? (
								<div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
							) : (
								'Save'
							)}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}

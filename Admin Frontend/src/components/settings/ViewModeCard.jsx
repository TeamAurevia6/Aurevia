import React from 'react';
import { Eye } from 'lucide-react';
import SettingsCard from './SettingsCard';

export default function ViewModeCard() {
	const handleRedirect = (role) => {
		const { protocol, hostname, port } = window.location;
		let redirectUrl = '';

		if (port) {
			// Dev environment: determine target port (swap 5173/5174 if standard, or target the other)
			const userPort = port === '5174' ? '5173' : (port === '5173' ? '5174' : '5173');
			redirectUrl = `${protocol}//${hostname}:${userPort}/demo/${role}`;
		} else {
			// Production/staging environment
			if (hostname.startsWith('admin.')) {
				// E.g., admin.aurevia.com -> aurevia.com
				const mainHostname = hostname.replace(/^admin\./, '');
				redirectUrl = `${protocol}//${mainHostname}/demo/${role}`;
			} else {
				// Same domain, path-based fallback
				redirectUrl = `/demo/${role}`;
			}
		}

		window.open(redirectUrl, '_blank');
	};

	return (
		<SettingsCard
			title="View Mode"
			description="Preview the platform using static demo data."
			icon={Eye}
		>
			<div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
				<button
					onClick={() => handleRedirect('student')}
					className="px-4 py-2.5 rounded-xl border border-purple-500/30 hover:border-purple-500 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 hover:text-white transition-all text-xs font-bold cursor-pointer text-center"
				>
					View As Student
				</button>
				<button
					onClick={() => handleRedirect('alumni')}
					className="px-4 py-2.5 rounded-xl border border-indigo-500/30 hover:border-indigo-500 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 hover:text-white transition-all text-xs font-bold cursor-pointer text-center"
				>
					View As Alumni
				</button>
			</div>
		</SettingsCard>
	);
}

import React from 'react';
import { LogOut, AlertCircle } from 'lucide-react';

export default function DemoLayout() {
	const handleExitDemo = () => {
		// Clear local storage and session storage
		sessionStorage.removeItem('demoMode');
		sessionStorage.removeItem('token');
		sessionStorage.removeItem('user');
		sessionStorage.removeItem('demo_mode');
		sessionStorage.removeItem('demo_token');
		sessionStorage.removeItem('demo_user');
		
		const { protocol, hostname, port } = window.location;
		let redirectUrl = '';
		if (port) {
			const adminPort = port === '5173' ? '5174' : (port === '5174' ? '5173' : '5174');
			redirectUrl = `${protocol}//${hostname}:${adminPort}/admin/settings`;
		} else {
			if (!hostname.startsWith('admin.')) {
				redirectUrl = `${protocol}//admin.${hostname}/admin/settings`;
			} else {
				redirectUrl = '/admin/settings';
			}
		}

		if (window.opener) {
			window.close();
			// Fallback in case window.close is blocked
			setTimeout(() => {
				window.location.href = redirectUrl;
			}, 100);
		} else {
			window.location.href = redirectUrl;
		}
	};

	return (
		<div className="fixed top-0 left-0 right-0 h-14 bg-slate-900/80 backdrop-blur-xl border-b border-white/15 z-50 flex items-center justify-between px-4 sm:px-6 shadow-2xl overflow-hidden select-none">
			{/* Subtle Shimmer Background Effect */}
			<div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/5 to-transparent -translate-x-full animate-[shimmer_3s_infinite]" 
				style={{
					animationName: 'shimmer',
					animationDuration: '3s',
					animationIterationCount: 'infinite'
				}}
			/>
			
			{/* Inject inline style for shimmer animation if it's not defined in the CSS */}
			<style>{`
				@keyframes shimmer {
					100% {
						transform: translateX(100%);
					}
				}
			`}</style>

			{/* Left section: Icon & Text */}
			<div className="flex items-center gap-2.5 relative z-10">
				<div className="flex items-center justify-center size-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
					<AlertCircle className="size-4.5 animate-pulse" />
				</div>
				<div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
					<span className="text-xs sm:text-sm font-bold text-white tracking-wide">
						Demo Mode Active
					</span>
					<span className="hidden sm:inline text-white/30 text-xs">|</span>
					<span className="text-[10px] sm:text-xs text-slate-300 font-medium leading-none sm:leading-normal">
						You are viewing static preview data.
					</span>
				</div>
			</div>

			{/* Right section: Exit Button */}
			<button
				onClick={handleExitDemo}
				className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/25 border border-cyan-500/30 hover:border-cyan-500/50 text-cyan-300 hover:text-white transition-all text-xs font-bold cursor-pointer relative z-10"
			>
				<LogOut className="size-3.5" />
				<span>Exit Demo</span>
			</button>
		</div>
	);
}

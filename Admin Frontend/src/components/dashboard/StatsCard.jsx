import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line } from 'recharts';

export default function StatsCard({ title, value, icon: Icon, trendData, color = 'purple' }) {
	const [displayVal, setDisplayVal] = useState(0);

	// Count-up animation
	useEffect(() => {
		let start = 0;
		const end = parseInt(value) || 0;
		if (end === 0) {
			setDisplayVal(0);
			return;
		}

		const duration = 800; // ms
		const steps = 25;
		const increment = Math.ceil(end / steps) || 1;
		const stepTime = duration / steps;

		const timer = setInterval(() => {
			start += increment;
			if (start >= end) {
				setDisplayVal(end);
				clearInterval(timer);
			} else {
				setDisplayVal(start);
			}
		}, stepTime);

		return () => clearInterval(timer);
	}, [value]);

	// Calculate growth % dynamically based on the trendData array
	const calculateGrowth = () => {
		if (!trendData || trendData.length < 2) return { percent: 0, positive: true };
		const startVal = trendData[0].count;
		const endVal = trendData[trendData.length - 1].count;
		if (startVal === 0) return { percent: endVal > 0 ? 100 : 0, positive: true };
		
		const change = endVal - startVal;
		const percent = parseFloat(((change / startVal) * 100).toFixed(1));
		return {
			percent: Math.abs(percent),
			positive: change >= 0
		};
	};

	const { percent, positive } = calculateGrowth();

	// HSL Tailored Color Schemes
	const colors = {
		purple: {
			border: 'border-purple-500/20 hover:border-purple-500/40',
			iconBg: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
			glow: 'shadow-[0_0_30px_rgba(168,85,247,0.1)]',
			sparkline: '#a855f7'
		},
		blue: {
			border: 'border-blue-500/20 hover:border-blue-500/40',
			iconBg: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
			glow: 'shadow-[0_0_30px_rgba(59,130,246,0.1)]',
			sparkline: '#3b82f6'
		},
		cyan: {
			border: 'border-cyan-500/20 hover:border-cyan-500/40',
			iconBg: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20',
			glow: 'shadow-[0_0_30px_rgba(6,182,212,0.1)]',
			sparkline: '#06b6d4'
		}
	};

	const theme = colors[color] || colors.purple;

	return (
		<div className={`relative flex flex-col justify-between p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md transition-all duration-500 ${theme.border} ${theme.glow} hover:-translate-y-1 overflow-hidden group`}>
			
			{/* Decorative grid gradient */}
			<div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-radial from-white/10 to-transparent blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none" />

			{/* Card Top Layout */}
			<div className="flex items-center justify-between gap-4">
				<span className="text-sm font-semibold tracking-wide text-slate-400 uppercase">{title}</span>
				<div className={`p-3 rounded-2xl ${theme.iconBg}`}>
					<Icon className="size-5" />
				</div>
			</div>

			{/* Card Body Counters */}
			<div className="mt-4 flex items-baseline gap-2">
				<h3 className="text-3xl font-extrabold text-white tracking-tight">{displayVal}</h3>
				
				{/* Growth Indicator */}
				<div className={`flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-lg ${
					positive 
						? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
						: 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
				}`}>
					{positive ? <TrendingUp className="size-3 shrink-0" /> : <TrendingDown className="size-3 shrink-0" />}
					<span>{percent}%</span>
				</div>
			</div>

			{/* Mini Sparkline Chart */}
			<div className="h-12 w-full mt-5 overflow-hidden">
				{trendData && trendData.length > 0 && (
					<ResponsiveContainer width="100%" height="100%">
						<LineChart data={trendData}>
							<Line 
								type="monotone" 
								dataKey="count" 
								stroke={theme.sparkline} 
								strokeWidth={2} 
								dot={false}
								isAnimationActive={true}
								animationDuration={800}
							/>
						</LineChart>
					</ResponsiveContainer>
				)}
			</div>
		</div>
	);
}

import { useState } from 'react';
import { 
	AreaChart, 
	Area, 
	XAxis, 
	YAxis, 
	CartesianGrid, 
	Tooltip, 
	ResponsiveContainer 
} from 'recharts';
import { TrendingUp, Users, GraduationCap, Award } from 'lucide-react';

export default function GrowthChart({ weeklyGrowth }) {
	const [activeMetric, setActiveMetric] = useState('users'); // users, students, alumni

	const metrics = {
		users: {
			label: 'Total Users',
			icon: Users,
			stroke: '#a855f7',
			fill: 'url(#colorUsers)',
			gradientStart: 'rgba(168,85,247,0.4)',
			gradientEnd: 'rgba(168,85,247,0.0)',
			desc: 'Student and Alumni growth aggregate'
		},
		students: {
			label: 'Students',
			icon: GraduationCap,
			stroke: '#3b82f6',
			fill: 'url(#colorStudents)',
			gradientStart: 'rgba(59,130,246,0.4)',
			gradientEnd: 'rgba(59,130,246,0.0)',
			desc: 'Accepted student profile registrations'
		},
		alumni: {
			label: 'Alumni',
			icon: Award,
			stroke: '#06b6d4',
			fill: 'url(#colorAlumni)',
			gradientStart: 'rgba(6,182,212,0.4)',
			gradientEnd: 'rgba(6,182,212,0.0)',
			desc: 'Accepted alumni profile registrations'
		}
	};

	const current = metrics[activeMetric];

	// Safe data getter
	const getChartData = () => {
		if (!weeklyGrowth || !weeklyGrowth[activeMetric]) return [];
		return weeklyGrowth[activeMetric];
	};

	// Custom Tooltip component
	const CustomTooltip = ({ active, payload, label }) => {
		if (active && payload && payload.length) {
			return (
				<div className="p-4 rounded-2xl border border-white/10 bg-[#090d16]/85 backdrop-blur-md shadow-2xl">
					<p className="text-xs font-semibold text-slate-400 mb-1.5">{label}</p>
					<div className="flex items-center gap-2">
						<div className="size-2 rounded-full" style={{ backgroundColor: current.stroke }} />
						<p className="text-sm font-bold text-white">
							{current.label}: <span className="font-extrabold text-purple-300">{payload[0].value}</span>
						</p>
					</div>
				</div>
			);
		}
		return null;
	};

	return (
		<div className="flex flex-col p-6 rounded-3xl border border-white/10 bg-white/5">
			
			{/* Chart Header */}
			<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
				<div>
					<h3 className="text-lg font-bold text-white flex items-center gap-2">
						<TrendingUp className="size-5 text-purple-400" />
						Weekly Growth Analytics
					</h3>
					<p className="text-xs text-slate-400 mt-1">{current.desc}</p>
				</div>

				{/* Metric Switcher tabs */}
				<div className="flex bg-[#0f172a]/80 border border-white/5 p-1 rounded-2xl shrink-0">
					{Object.entries(metrics).map(([key, config]) => {
						const Icon = config.icon;
						const isActive = activeMetric === key;
						return (
							<button
								key={key}
								onClick={() => setActiveMetric(key)}
								className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-300 cursor-pointer ${
									isActive
										? 'bg-purple-500/20 text-white border border-purple-500/30'
										: 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
								}`}
							>
								<Icon className="size-3.5" />
								<span>{config.label}</span>
							</button>
						);
					})}
				</div>
			</div>

			{/* Chart Display Area */}
			<div className="h-[320px] w-full">
				<ResponsiveContainer width="100%" height="100%">
					<AreaChart
						data={getChartData()}
						margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
					>
						<defs>
							<linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
								<stop offset="5%" stopColor="#a855f7" stopOpacity={0.4}/>
								<stop offset="95%" stopColor="#a855f7" stopOpacity={0.0}/>
							</linearGradient>
							<linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
								<stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
								<stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
							</linearGradient>
							<linearGradient id="colorAlumni" x1="0" y1="0" x2="0" y2="1">
								<stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
								<stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0}/>
							</linearGradient>
						</defs>

						<CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
						
						<XAxis 
							dataKey="date" 
							stroke="rgba(255,255,255,0.4)" 
							fontSize={11}
							tickLine={false}
							axisLine={false}
							dy={10}
						/>
						
						<YAxis 
							stroke="rgba(255,255,255,0.4)" 
							fontSize={11}
							tickLine={false}
							axisLine={false}
							dx={-10}
							allowDecimals={false}
						/>
						
						<Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }} />
						
						<Area 
							type="monotone" 
							dataKey="count" 
							stroke={current.stroke} 
							strokeWidth={3} 
							fill={current.fill} 
							isAnimationActive={true}
							animationDuration={1000}
						/>
					</AreaChart>
				</ResponsiveContainer>
			</div>
		</div>
	);
}

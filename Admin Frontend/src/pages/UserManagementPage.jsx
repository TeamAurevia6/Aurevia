import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import UserTable from '../components/userManagement/UserTable';
import SuspendModal from '../components/userManagement/SuspendModal';
import BlockModal from '../components/userManagement/BlockModal';
import BanConfirmationModal from '../components/userManagement/BanConfirmationModal';
import DeleteAccountModal from '../components/userManagement/DeleteAccountModal';
import {
	ModerationProvider,
	useModeration,
} from '../context/ModerationContext';
import { Search, Filter, Users, GraduationCap } from 'lucide-react';
import DataUploadSection from '../components/userManagement/dataUpload/DataUploadSection';
import { useUser } from '../context/UserContext';
import BatchCard from '../components/userManagement/roleChange/BatchCard';
import WarningModal from '../components/userManagement/WarningModal';

function UserManagementContent() {
	const location = useLocation();
	const queryParams = new URLSearchParams(location.search);
	const targetUserId =
		queryParams.get('userId') || queryParams.get('reportedUserId');
	const queryTab = queryParams.get('tab');

	const {
		searchQuery,
		setSearchQuery,
		selectedRole,
		setSelectedRole,
		selectedBatch,
		setSelectedBatch,
	} = useModeration();

	const [activeTab, setActiveTab] = useState('users');
	const [activeSubTab, setActiveSubTab] = useState(queryTab || 'users'); // 'users', 'upload', 'role'

	// Sync active tab with search parameter tab if it changes
	useEffect(() => {
		const tab = queryParams.get('tab');
		if (tab) {
			setActiveSubTab(tab);
		}
	}, [location.search]);

	const batchOptions = [
		{ value: 'all', label: 'All Batches' },
		{ value: '2022-2026', label: '2022 - 2026' },
		{ value: '2021-2025', label: '2021 - 2025' },
		{ value: '2020-2024', label: '2020 - 2024' },
		{ value: '2023-2027', label: '2023 - 2027' },
		{ value: '2015-2019', label: '2015 - 2019' },
		{ value: '2018-2022', label: '2018 - 2022' },
		{ value: '2016-2020', label: '2016 - 2020' },
		{ value: '2014-2018', label: '2014 - 2018' },
		{ value: '2012-2016', label: '2012 - 2016' },
	];

	// Parse search parameters if targetUserId exists
	useEffect(() => {
		if (targetUserId) {
			// Pre-clear filters so the target user is visible
			setSearchQuery('');
			setSelectedRole('all');
			setSelectedBatch('all');
		}
	}, [targetUserId, setSearchQuery, setSelectedRole, setSelectedBatch]);

	return (
		<div className='min-h-screen bg-[#02040a] text-slate-100 flex flex-col lg:flex-row relative'>
			{/* Dynamic gradient orbs for neon lighting effect */}
			<div className='absolute top-0 right-0 w-125 h-125 rounded-full bg-purple-500/5 blur-[150px] pointer-events-none' />
			<div className='absolute bottom-0 left-0 w-125 h-125 rounded-full bg-blue-500/5 blur-[150px] pointer-events-none' />

			{/* Sidebar Layout */}
			<Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

			{/* Main Content Area */}
			<main className='flex-1 min-w-0 p-4 sm:p-6 lg:p-8 md:pt-20 pt-20 lg:pt-8 flex flex-col gap-6 relative z-10'>
				{/* Sticky Header */}
				<header className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/10'>
					<div>
						<h2 className='text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2'>
							User Management
						</h2>
						<p className='text-xs text-slate-400 mt-1'>
							Manage users, moderate activities and maintain
							community safety.
						</p>
					</div>

					{/* Badge status */}
					<div className='flex items-center gap-3 self-start sm:self-auto bg-[#0f172a]/60 border border-white/10 p-2 rounded-2xl'>
						<span className='size-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse' />
						<span className='text-xs font-bold text-slate-300 tracking-wide'>
							Moderation System Connected
						</span>
					</div>
				</header>

				{/* Top Navigation Tabs */}
				<div className='flex items-center gap-1 border-b border-white/5 pb-px mb-4'>
					<button
						onClick={() => setActiveSubTab('users')}
						className={`px-4 py-2.5 text-xs border-b-2 cursor-pointer transition-all duration-300 ${
							activeSubTab === 'users'
								? 'border-purple-500 text-white font-bold'
								: 'border-transparent text-slate-500 hover:text-slate-300 font-semibold'
						}`}
					>
						All Users
					</button>
					<button
						onClick={() => setActiveSubTab('upload')}
						className={`px-4 py-2.5 text-xs border-b-2 cursor-pointer transition-all duration-300 ${
							activeSubTab === 'upload'
								? 'border-purple-500 text-white font-bold'
								: 'border-transparent text-slate-500 hover:text-slate-300 font-semibold'
						}`}
					>
						Data Upload
					</button>
					<button
						onClick={() => setActiveSubTab('role')}
						className={`px-4 py-2.5 text-xs border-b-2 cursor-pointer transition-all duration-300 ${
							activeSubTab === 'role'
								? 'border-purple-500 text-white font-bold'
								: 'border-transparent text-slate-500 hover:text-slate-300 font-semibold'
						}`}
					>
						Role Change
					</button>
				</div>

				{activeSubTab === 'users' ? (
					<>
						{/* Table Filter Panel */}
						<div className='flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md'>
							<div className='flex items-center gap-2.5'>
								<Users className='size-5 text-purple-400' />
								<div>
									<h4 className='text-sm font-bold text-white'>
										Platform Directory
									</h4>
									<p className='text-[11px] text-slate-400'>
										Moderating platform student and alumni
										accounts.
									</p>
								</div>
							</div>

							{/* Search & Filters */}
							<div className='flex flex-wrap items-center gap-3 w-full md:w-auto'>
								{/* Search Field */}
								<div className='relative flex-1 min-w-[200px] sm:flex-none'>
									<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400' />
									<input
										type='text'
										value={searchQuery}
										onChange={(e) =>
											setSearchQuery(e.target.value)
										}
										placeholder='Search by name or email...'
										className='w-full sm:w-60 rounded-xl border border-white/10 bg-[#0f172a]/50 text-white placeholder:text-slate-400 pl-9 pr-4 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500/20 transition-all'
									/>
								</div>

								{/* Role Filter */}
								<div className='relative'>
									<select
										value={selectedRole}
										onChange={(e) =>
											setSelectedRole(e.target.value)
										}
										className='appearance-none rounded-xl border border-white/10 bg-[#0f172a]/50 text-white pl-4 pr-9 py-2 text-sm focus:border-purple-500 focus:outline-none transition-all cursor-pointer'
									>
										<option
											value='all'
											className='bg-[#0f172a] text-slate-300'
										>
											All Roles
										</option>
										<option
											value='student'
											className='bg-[#0f172a] text-slate-300'
										>
											Students
										</option>
										<option
											value='alumni'
											className='bg-[#0f172a] text-slate-300'
										>
											Alumni
										</option>
									</select>
									<Filter className='absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 pointer-events-none' />
								</div>

								{/* Batch Filter */}
								<div className='relative'>
									<select
										value={selectedBatch}
										onChange={(e) =>
											setSelectedBatch(e.target.value)
										}
										className='appearance-none rounded-xl border border-white/10 bg-[#0f172a]/50 text-white pl-4 pr-9 py-2 text-sm focus:border-purple-500 focus:outline-none transition-all cursor-pointer'
									>
										{batchOptions.map((opt) => (
											<option
												key={opt.value}
												value={opt.value}
												className='bg-[#0f172a] text-slate-300'
											>
												{opt.label}
											</option>
										))}
									</select>
									<Filter className='absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 pointer-events-none' />
								</div>
							</div>
						</div>

						{/* User Table List */}
						<UserTable highlightedUserId={targetUserId} />
					</>
				) : activeSubTab === 'upload' ? (
					<DataUploadSection />
				) : activeSubTab === 'role' ? (
					<RoleChangeTabContent />
				) : null}

				{/* Modals */}
				<SuspendModal />
				<BlockModal />
				<BanConfirmationModal />
				<DeleteAccountModal />
				<WarningModal />
			</main>
		</div>
	);
}

function RoleChangeTabContent() {
	const { outgoingBatches, getOutgoingBatches, loading } = useUser();

	useEffect(() => {
		getOutgoingBatches();
	}, []);

	if (loading && outgoingBatches.length === 0) {
		return (
			<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse'>
				{[1, 2, 3].map((i) => (
					<div
						key={i}
						className='bg-slate-800/20 border border-white/5 rounded-2xl p-6 h-40 flex flex-col justify-between'
					>
						<div className='flex justify-between items-start'>
							<div className='flex items-center gap-3'>
								<div className='w-10 h-10 rounded-xl bg-white/5' />
								<div className='space-y-2'>
									<div className='w-24 h-4 rounded bg-white/5' />
									<div className='w-16 h-3 rounded bg-white/5' />
								</div>
							</div>
							<div className='w-8 h-8 rounded-full bg-white/5' />
						</div>
						<div className='grid grid-cols-2 gap-4 pt-2 border-t border-white/5 animate-pulse'>
							<div className='h-4 bg-white/5 rounded' />
							<div className='h-4 bg-white/5 rounded' />
						</div>
					</div>
				))}
			</div>
		);
	}

	if (outgoingBatches.length === 0) {
		return (
			<div className='rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-16 text-center flex flex-col items-center justify-center shadow-2xl relative overflow-hidden'>
				<div className='absolute -left-12 -top-12 w-32 h-32 rounded-full bg-purple-500/5 blur-2xl pointer-events-none' />
				<div className='w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400 mb-5 shadow-[0_0_15px_rgba(168,85,247,0.1)]'>
					<GraduationCap className='w-8 h-8' />
				</div>
				<h3 className='text-lg font-bold text-white tracking-tight'>
					No outgoing batches found
				</h3>
				<p className='text-xs text-slate-400 mt-2 max-w-sm leading-relaxed'>
					There are currently no eligible students for alumni
					conversion.
				</p>
			</div>
		);
	}

	return (
		<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
			{outgoingBatches.map((batch) => (
				<BatchCard key={batch.batchName} batch={batch} />
			))}
		</div>
	);
}

export default function UserManagementPage() {
	return (
		<ModerationProvider>
			<UserManagementContent />
		</ModerationProvider>
	);
}

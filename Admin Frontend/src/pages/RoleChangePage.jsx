import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertCircle, Building2, Users } from 'lucide-react';
import { useUser } from '../context/UserContext';
import DepartmentCard from '../components/userManagement/roleChange/DepartmentCard';
import RoleConvertModal from '../components/userManagement/roleChange/RoleConvertModal';

/**
 * RoleChangePage — Details & department grid for selected outgoing batch.
 * Route: /admin/user-management/role-change/:batch
 */
export default function RoleChangePage() {
	const { batch: urlBatch } = useParams();
	const batchName = decodeURIComponent(urlBatch || '');
	const navigate = useNavigate();

	const {
		departments,
		outgoingBatches,
		getDepartmentsForBatch,
		getOutgoingBatches,
		convertDepartment,
		conversionStatus,
		loading,
	} = useUser();

	const [selectedDept, setSelectedDept] = useState(null);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [actionSuccess, setActionSuccess] = useState(null); // 'success' or 'error'

	// Fetch batch details and departments on mount
	useEffect(() => {
		if (batchName) {
			getDepartmentsForBatch(batchName);
			getOutgoingBatches();
		}
	}, [batchName]);

	// Find active batch details
	const batchInfo = outgoingBatches.find((b) => b.batchName === batchName) || {
		batchName: batchName,
		courseDuration: 'Eligible Course',
		studentCount: departments.reduce((acc, curr) => acc + curr.studentCount, 0),
		departmentCount: departments.length,
	};

	const handleSelectDept = (deptName) => {
		if (selectedDept === deptName) {
			setSelectedDept(null); // Toggle select off
		} else {
			setSelectedDept(deptName);
		}
	};

	const handleConvertClick = () => {
		if (!selectedDept) return;
		setActionSuccess(null);
		setIsModalOpen(true);
	};

	const handleConfirmConversion = async () => {
		if (!selectedDept) return;
		
		const success = await convertDepartment(batchName, selectedDept);
		setIsModalOpen(false);

		if (success) {
			setActionSuccess('success');
			setSelectedDept(null); // Clear selection
		} else {
			setActionSuccess('error');
		}
	};

	// Find student count of selected department
	const selectedDeptInfo = departments.find((d) => d.departmentName === selectedDept);
	const selectedStudentCount = selectedDeptInfo ? selectedDeptInfo.studentCount : 0;

	return (
		<div className="min-h-screen bg-[#02040a] text-slate-100 p-4 sm:p-6 lg:p-8 flex flex-col relative">
			{/* Neo background orbs */}
			<div className="absolute top-0 right-0 w-120 h-120 rounded-full bg-purple-500/5 blur-[150px] pointer-events-none" />
			<div className="absolute bottom-0 left-0 w-120 h-120 rounded-full bg-blue-500/5 blur-[150px] pointer-events-none" />

			{/* Breadcrumb / Nav Header */}
			<div className="max-w-7xl mx-auto w-full mb-6 z-10">
				<button
					onClick={() => navigate('/admin/user-management?tab=role')}
					className="group inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
				>
					<ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-0.5 transition-transform" />
					<span>Back to User Management</span>
				</button>
			</div>

			{/* Main Glass Layout Container */}
			<main className="max-w-7xl mx-auto w-full flex-1 z-10 flex flex-col gap-6">
				
				{/* Top Status Header Bar */}
				<section className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-3xl border border-white/10 bg-[#0f172a]/30 backdrop-blur-xl shadow-2xl relative overflow-hidden">
					{/* Glowing effect inside header */}
					<div className="absolute -left-12 -top-12 w-28 h-28 rounded-full bg-purple-500/10 blur-xl pointer-events-none" />
					
					<div className="flex flex-col gap-2">
						<div className="flex items-center gap-3">
							<span className="text-xs uppercase tracking-widest font-extrabold text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
								Alumni Conversion Process
							</span>
						</div>
						<h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white mt-1">
							Batch {batchInfo.batchName} Outgoing Directory
						</h1>
						
						{/* Info pills */}
						<div className="flex flex-wrap gap-4 items-center mt-2 text-xs text-slate-400">
							<span className="flex items-center gap-1.5 bg-slate-800/40 px-2.5 py-1 rounded-lg border border-white/5">
								<Building2 className="w-3.5 h-3.5 text-slate-400" />
								{batchInfo.courseDuration}
							</span>
							<span className="flex items-center gap-1.5 bg-slate-800/40 px-2.5 py-1 rounded-lg border border-white/5">
								<Users className="w-3.5 h-3.5 text-slate-400" />
								{batchInfo.studentCount} Students Remaining
							</span>
						</div>
					</div>

					{/* Action Trigger Button */}
					<div className="flex flex-col sm:flex-row items-center gap-3">
						<button
							onClick={handleConvertClick}
							disabled={!selectedDept || loading}
							className={`w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs shadow-lg transition-all duration-300 active:scale-95 cursor-pointer ${
								selectedDept
									? 'bg-gradient-to-r from-purple-600 to-indigo-650 hover:from-purple-500 hover:to-indigo-600 text-white shadow-purple-500/10 hover:shadow-purple-500/25 border border-purple-400/20'
									: 'bg-slate-800/30 border border-white/5 text-slate-500 cursor-not-allowed'
							}`}
						>
							Convert Department Students
						</button>
					</div>
				</section>

				{/* Toast / Status notifications for outcomes */}
				{actionSuccess && (
					<div
						className={`p-4 rounded-2xl border flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top-3 duration-250 ${
							actionSuccess === 'success'
								? 'bg-emerald-500/5 border-emerald-500/25 text-emerald-300'
								: 'bg-rose-500/5 border-rose-500/25 text-rose-300'
						}`}
					>
						<div className="flex items-center gap-3">
							{actionSuccess === 'success' ? (
								<CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
							) : (
								<AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
							)}
							<div>
								<h5 className="text-sm font-bold">
									{actionSuccess === 'success'
										? 'Conversion is successful'
										: 'Some issue appeared.'}
								</h5>
								<p className="text-[11px] text-slate-400 mt-0.5">
									{actionSuccess === 'success'
										? 'All eligible students in this department have been converted to Alumni.'
										: 'We could not complete the operation. Retry the action.'}
								</p>
							</div>
						</div>
						<button
							onClick={() => setActionSuccess(null)}
							className="text-slate-400 hover:text-white text-xs px-2 py-1 hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
						>
							Dismiss
						</button>
					</div>
				)}

				{/* Grid Section */}
				<div className="flex flex-col gap-4">
					<div className="flex items-center justify-between border-b border-white/5 pb-3">
						<h3 className="text-sm font-bold text-white tracking-wide uppercase">
							Eligible Outgoing Departments
						</h3>
						<p className="text-[11px] text-slate-500 font-semibold">
							Select a department card to proceed with conversion
						</p>
					</div>

					{loading && departments.length === 0 ? (
						/* Skeletons loader */
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
							{[1, 2, 3, 4].map((i) => (
								<div
									key={i}
									className="bg-slate-800/20 border border-white/5 rounded-2xl p-5 h-36 flex flex-col justify-between animate-pulse"
								>
									<div className="flex justify-between items-start">
										<div className="w-10 h-10 rounded-xl bg-white/5" />
										<div className="w-16 h-5 rounded-full bg-white/5" />
									</div>
									<div className="space-y-2">
										<div className="w-3/4 h-4 rounded bg-white/5" />
										<div className="w-1/2 h-3 rounded bg-white/5" />
									</div>
								</div>
							))}
						</div>
					) : departments.length === 0 ? (
						/* Empty State */
						<div className="rounded-3xl border border-white/5 bg-[#0f172a]/20 backdrop-blur-md p-12 text-center flex flex-col items-center justify-center">
							<div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
								<CheckCircle2 className="w-7 h-7" />
							</div>
							<h4 className="text-base font-bold text-white">Batch Complete!</h4>
							<p className="text-xs text-slate-400 mt-2 max-w-sm leading-relaxed">
								No outgoing student departments remaining for Batch {batchName}. All students have successfully transitioned to Alumni.
							</p>
						</div>
					) : (
						/* Department Grid */
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
							{departments.map((dept) => {
								const statusKey = `${batchName}-${dept.departmentName}`;
								const activeStatus = conversionStatus[statusKey] || 'pending';

								return (
									<DepartmentCard
										key={dept.departmentName}
										department={dept}
										isSelected={selectedDept === dept.departmentName}
										isAnySelected={selectedDept !== null}
										status={activeStatus}
										onSelect={() => handleSelectDept(dept.departmentName)}
									/>
								);
							})}
						</div>
					)}
				</div>

				{/* Confirmation modal */}
				<RoleConvertModal
					isOpen={isModalOpen}
					onClose={() => setIsModalOpen(false)}
					onConfirm={handleConfirmConversion}
					batchName={batchName}
					departmentName={selectedDept || ''}
					studentCount={selectedStudentCount}
					isLoading={loading}
				/>
			</main>
		</div>
	);
}

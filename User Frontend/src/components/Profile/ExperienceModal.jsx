import { useState, useEffect, useRef } from 'react';
import { X, Save, Plus, Trash2, Edit2 } from 'lucide-react';
import api from '../../services/api';

const DEFAULT_ROLES = [
	"Software Engineer",
	"Senior Software Engineer",
	"Product Manager",
	"Product Designer",
	"Data Scientist",
	"DevOps Engineer",
	"Frontend Developer",
	"Backend Developer",
	"Research Lead",
	"UX Director",
	"Full Stack Developer",
	"Machine Learning Engineer",
	"Marketing Lead",
	"Technical Writer"
];

export default function ExperienceModal({ isOpen, onClose, initialExperiences = [], onSave, addToast }) {
	const [experiences, setExperiences] = useState([]);
	const [isSaving, setIsSaving] = useState(false);

	// Form states for adding/editing a single experience item
	const [formItem, setFormItem] = useState({ role: '', company: '', duration: '', description: '' });
	const [editingIndex, setEditingIndex] = useState(-1);
	
	// Role suggestions states
	const [suggestions, setSuggestions] = useState([]);
	const [showSuggestions, setShowSuggestions] = useState(false);
	const suggestionRef = useRef(null);

	useEffect(() => {
		if (isOpen) {
			setExperiences(JSON.parse(JSON.stringify(initialExperiences)));
			setFormItem({ role: '', company: '', duration: '', description: '' });
			setEditingIndex(-1);
		}
	}, [isOpen, initialExperiences]);

	// Close suggestions dropdown on outside click
	useEffect(() => {
		const handleOutsideClick = (e) => {
			if (suggestionRef.current && !suggestionRef.current.contains(e.target)) {
				setShowSuggestions(false);
			}
		};
		document.addEventListener('mousedown', handleOutsideClick);
		return () => document.removeEventListener('mousedown', handleOutsideClick);
	}, []);

	if (!isOpen) return null;

	const handleRoleChange = (value) => {
		setFormItem(prev => ({ ...prev, role: value }));
		if (value.trim()) {
			const filtered = DEFAULT_ROLES.filter(r => 
				r.toLowerCase().includes(value.toLowerCase()) && 
				r.toLowerCase() !== value.toLowerCase()
			);
			setSuggestions(filtered);
			setShowSuggestions(filtered.length > 0);
		} else {
			setSuggestions([]);
			setShowSuggestions(false);
		}
	};

	const selectSuggestion = (role) => {
		setFormItem(prev => ({ ...prev, role }));
		setSuggestions([]);
		setShowSuggestions(false);
	};

	const handleAddOrUpdateItem = () => {
		if (!formItem.role || !formItem.company || !formItem.duration) {
			addToast?.('Please fill out Role, Company, and Duration', 'warning');
			return;
		}

		if (editingIndex > -1) {
			// Update
			const updated = [...experiences];
			updated[editingIndex] = formItem;
			setExperiences(updated);
			setEditingIndex(-1);
			addToast?.('Experience item updated in list', 'info');
		} else {
			// Add
			setExperiences(prev => [...prev, formItem]);
			addToast?.('Experience item added to list', 'success');
		}

		setFormItem({ role: '', company: '', duration: '', description: '' });
		setSuggestions([]);
		setShowSuggestions(false);
	};

	const handleStartEdit = (index) => {
		setEditingIndex(index);
		setFormItem({ ...experiences[index] });
	};

	const handleRemoveItem = (index) => {
		setExperiences(prev => prev.filter((_, idx) => idx !== index));
		addToast?.('Experience item removed from list', 'info');
		if (editingIndex === index) {
			setFormItem({ role: '', company: '', duration: '', description: '' });
			setEditingIndex(-1);
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsSaving(true);
		try {
			const res = await api.patch('/api/profile/update', {
				section: 'experience',
				data: { experiences }
			});
			if (res.data) {
				onSave(res.data);
				addToast?.('Profile updated successfully', 'success');
				onClose();
			}
		} catch (err) {
			console.error('Error saving experiences:', err);
			addToast?.('Failed to update experience details', 'error');
		} finally {
			setIsSaving(false);
		}
	};

	const hasChanges = JSON.stringify(experiences) !== JSON.stringify(initialExperiences);

	return (
		<div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-in fade-in duration-200">
			<div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[85vh] overflow-hidden animate-in zoom-in-95 duration-200">
				
				{/* Header */}
				<div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 shrink-0">
					<h3 className="text-base font-bold text-gray-900">Manage Experience</h3>
					<button
						onClick={onClose}
						className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
					>
						<X className="size-5" />
					</button>
				</div>

				{/* Body Content */}
				<div className="flex-1 overflow-y-auto p-6 space-y-6">
					
					{/* Add / Edit Form */}
					<div className="bg-gray-50 border border-gray-200/60 p-5 rounded-2xl space-y-4">
						<h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-800">
							{editingIndex > -1 ? 'Edit Selected Experience' : 'Add New Experience'}
						</h4>
						
						<div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
							
							{/* Role input with suggestions */}
							<div className="relative" ref={suggestionRef}>
								<input
									type="text"
									placeholder="Role (e.g. Developer)"
									value={formItem.role}
									onChange={(e) => handleRoleChange(e.target.value)}
									className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:border-cyan-500 bg-white"
								/>
								{showSuggestions && (
									<ul className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg py-1.5 max-h-40 overflow-y-auto z-50 animate-in fade-in slide-in-from-top-1 duration-150">
										{suggestions.map((roleOpt) => (
											<li key={roleOpt}>
												<button
													type="button"
													onClick={() => selectSuggestion(roleOpt)}
													className="w-full text-left px-3 py-2 text-xs hover:bg-cyan-50/60 text-gray-700 transition-colors cursor-pointer"
												>
													{roleOpt}
												</button>
											</li>
										))}
									</ul>
								)}
							</div>

							<input
								type="text"
								placeholder="Company (e.g. Google)"
								value={formItem.company}
								onChange={(e) => setFormItem(prev => ({ ...prev, company: e.target.value }))}
								className="text-xs rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:border-cyan-500 bg-white"
							/>
							
							<input
								type="text"
								placeholder="Duration (e.g. 2024 - Present)"
								value={formItem.duration}
								onChange={(e) => setFormItem(prev => ({ ...prev, duration: e.target.value }))}
								className="text-xs rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:border-cyan-500 bg-white"
							/>

						</div>

						<textarea
							placeholder="Provide a description of your accomplishments in this role..."
							rows={3}
							value={formItem.description}
							onChange={(e) => setFormItem(prev => ({ ...prev, description: e.target.value }))}
							className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:border-cyan-500 bg-white"
						/>

						<div className="flex justify-end gap-2">
							{editingIndex > -1 && (
								<button
									type="button"
									onClick={() => {
										setEditingIndex(-1);
										setFormItem({ role: '', company: '', duration: '', description: '' });
									}}
									className="px-3.5 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded-xl cursor-pointer"
								>
									Cancel Edit
								</button>
							)}
							<button
								type="button"
								onClick={handleAddOrUpdateItem}
								className="inline-flex items-center gap-1.5 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold cursor-pointer active:scale-95 transition-all"
							>
								{editingIndex > -1 ? <Save className="size-3.5" /> : <Plus className="size-3.5" />}
								<span>{editingIndex > -1 ? 'Update Item' : 'Add to List'}</span>
							</button>
						</div>
					</div>

					{/* Experience List */}
					<div className="space-y-3">
						<h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-500">Current Experiences List ({experiences.length})</h4>
						{experiences.length === 0 ? (
							<div className="text-center py-8 border-2 border-dashed border-gray-100 rounded-2xl">
								<p className="text-sm text-gray-400">No experiences added to this list yet.</p>
							</div>
						) : (
							<div className="space-y-2">
								{experiences.map((exp, index) => (
									<div
										key={index}
										className="flex justify-between items-center bg-white border border-gray-100 p-4 rounded-2xl shadow-2xs hover:border-cyan-100 transition-colors"
									>
										<div className="min-w-0 pr-4">
											<p className="text-sm font-bold text-gray-900 truncate">{exp.role}</p>
											<p className="text-xs text-cyan-600/95 font-semibold mt-0.5">{exp.company} • {exp.duration}</p>
											{exp.description && (
												<p className="text-xs text-gray-500 mt-1.5 line-clamp-1 leading-relaxed">
													{exp.description}
												</p>
											)}
										</div>
										<div className="flex gap-1.5 shrink-0">
											<button
												onClick={() => handleStartEdit(index)}
												className="p-1.5 rounded-lg text-gray-400 hover:text-cyan-600 hover:bg-cyan-50 cursor-pointer"
												title="Edit item"
											>
												<Edit2 className="size-4" />
											</button>
											<button
												onClick={() => handleRemoveItem(index)}
												className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 cursor-pointer"
												title="Delete item"
											>
												<Trash2 className="size-4" />
											</button>
										</div>
									</div>
								))}
							</div>
						)}
					</div>

				</div>

				{/* Modal Footer */}
				<div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50 shrink-0">
					<button
						type="button"
						onClick={onClose}
						className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-xl cursor-pointer"
					>
						Cancel
					</button>
					<button
						type="button"
						onClick={handleSubmit}
						disabled={!hasChanges || isSaving}
						className={`inline-flex items-center gap-2 px-5 py-2 text-white text-sm font-semibold rounded-xl transition-all duration-200 ${
							hasChanges && !isSaving
								? 'bg-linear-to-r from-cyan-500 to-blue-600 hover:shadow-md hover:brightness-105 cursor-pointer active:scale-95'
								: 'bg-gray-300 text-gray-500 cursor-not-allowed'
						}`}
					>
						<Save className="size-4" />
						<span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
					</button>
				</div>

			</div>
		</div>
	);
}

import { useState, useEffect, useRef } from 'react';
import { X, Save, Plus } from 'lucide-react';
import api from '../../services/api';

export default function SkillsModal({ isOpen, onClose, initialSkills = [], onSave, addToast }) {
	const [skills, setSkills] = useState([]);
	const [inputText, setInputText] = useState('');
	const [suggestions, setSuggestions] = useState([]);
	const [showSuggestions, setShowSuggestions] = useState(false);
	const [activeIndex, setActiveIndex] = useState(-1);
	const [isSaving, setIsSaving] = useState(false);

	const suggestionRef = useRef(null);

	useEffect(() => {
		if (isOpen) {
			setSkills(JSON.parse(JSON.stringify(initialSkills)));
			setInputText('');
			setSuggestions([]);
			setShowSuggestions(false);
			setActiveIndex(-1);
		}
	}, [isOpen, initialSkills]);

	// Fetch suggestions while typing
	useEffect(() => {
		const fetchSuggestions = async () => {
			if (!inputText.trim()) {
				setSuggestions([]);
				setShowSuggestions(false);
				setActiveIndex(-1);
				return;
			}

			try {
				const res = await api.get(`/api/skills/search?q=${encodeURIComponent(inputText.trim())}`);
				const results = res.data || [];
				
				// Exclude skills that are already selected
				const filtered = results.filter(s => !skills.includes(s));
				setSuggestions(filtered);
				setShowSuggestions(true);
				setActiveIndex(-1);
			} catch (err) {
				console.error('Error fetching skill suggestions:', err);
			}
		};

		const debounceTimer = setTimeout(fetchSuggestions, 150);
		return () => clearTimeout(debounceTimer);
	}, [inputText, skills]);

	// Handle click outside suggestions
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

	const handleAddSkill = (skill) => {
		const cleanedSkill = skill.trim();
		if (!cleanedSkill) return;

		if (skills.includes(cleanedSkill)) {
			addToast?.('Skill already selected', 'warning');
			return;
		}

		setSkills(prev => [...prev, cleanedSkill]);
		setInputText('');
		setSuggestions([]);
		setShowSuggestions(false);
		setActiveIndex(-1);
		addToast?.(`Added skill: ${cleanedSkill}`, 'success');
	};

	const handleRemoveSkill = (skillToRemove) => {
		setSkills(prev => prev.filter(s => s !== skillToRemove));
		addToast?.(`Removed skill: ${skillToRemove}`, 'info');
	};

	const handleKeyDown = (e) => {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			if (suggestions.length > 0) {
				setActiveIndex(prev => (prev + 1) % suggestions.length);
			}
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			if (suggestions.length > 0) {
				setActiveIndex(prev => (prev - 1 + suggestions.length) % suggestions.length);
			}
		} else if (e.key === 'Enter') {
			e.preventDefault();
			if (activeIndex >= 0 && activeIndex < suggestions.length) {
				handleAddSkill(suggestions[activeIndex]);
			} else if (inputText.trim()) {
				// Add as custom skill
				handleAddSkill(inputText);
			}
		} else if (e.key === 'Escape') {
			setShowSuggestions(false);
			setActiveIndex(-1);
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsSaving(true);
		try {
			const res = await api.patch('/api/profile/update', {
				section: 'skills',
				data: { skills }
			});
			if (res.data) {
				onSave(res.data);
				addToast?.('Profile updated successfully', 'success');
				onClose();
			}
		} catch (err) {
			console.error('Error saving skills:', err);
			addToast?.('Failed to update skills details', 'error');
		} finally {
			setIsSaving(false);
		}
	};

	const hasChanges = JSON.stringify(skills) !== JSON.stringify(initialSkills);

	return (
		<div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-in fade-in duration-200">
			<div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[85vh] overflow-hidden animate-in zoom-in-95 duration-200">
				
				{/* Header */}
				<div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 shrink-0">
					<h3 className="text-base font-bold text-gray-900">Manage Skills</h3>
					<button
						onClick={onClose}
						className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
					>
						<X className="size-5" />
					</button>
				</div>

				{/* Body Content */}
				<div className="flex-1 overflow-y-auto p-6 space-y-6">
					
					{/* Input search and suggestions dropdown */}
					<div className="relative space-y-2" ref={suggestionRef}>
						<label className="block text-xs font-bold text-gray-700">Add Skills</label>
						<div className="flex gap-2">
							<input
								type="text"
								value={inputText}
								onChange={(e) => setInputText(e.target.value)}
								onKeyDown={handleKeyDown}
								placeholder="Search skills (e.g. React, Node.js)"
								className="flex-1 text-sm rounded-xl border border-gray-200 px-3.5 py-2.5 focus:outline-none focus:border-cyan-500 bg-white"
							/>
							<button
								type="button"
								onClick={() => handleAddSkill(inputText)}
								className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-sm font-semibold cursor-pointer active:scale-95 transition-all"
							>
								Add
							</button>
						</div>

						{/* Suggestions List */}
						{showSuggestions && (
							<div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg py-1.5 max-h-48 overflow-y-auto z-50 animate-in fade-in slide-in-from-top-1 duration-150">
								{suggestions.length > 0 ? (
									<ul>
										{suggestions.map((skillOpt, idx) => (
											<li key={skillOpt}>
												<button
													type="button"
													onClick={() => handleAddSkill(skillOpt)}
													className={`w-full text-left px-4 py-2 text-xs transition-colors cursor-pointer ${
														idx === activeIndex
															? 'bg-cyan-500 text-white font-bold'
															: 'hover:bg-cyan-50/60 text-gray-700'
													}`}
												>
													{skillOpt}
												</button>
											</li>
										))}
									</ul>
								) : (
									<div className="px-4 py-3 text-xs text-gray-500 italic">
										No matching skill found. Press Enter to add as a new skill.
									</div>
								)}
							</div>
						)}
					</div>

					{/* Selected Skills Chips */}
					<div className="space-y-3">
						<h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-500">Selected Skills ({skills.length})</h4>
						{skills.length === 0 ? (
							<div className="text-center py-6 border-2 border-dashed border-gray-100 rounded-2xl">
								<p className="text-sm text-gray-400">No skills selected yet.</p>
							</div>
						) : (
							<div className="flex flex-wrap gap-2">
								{skills.map((skill) => (
									<span
										key={skill}
										className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-linear-to-r from-cyan-500/5 to-blue-500/5 hover:from-cyan-500/10 hover:to-blue-500/10 text-cyan-700 text-xs font-semibold rounded-xl border border-cyan-100/50 shadow-2xs hover:scale-105 transition-all"
									>
										<span>{skill}</span>
										<button
											type="button"
											onClick={() => handleRemoveSkill(skill)}
											className="text-cyan-500 hover:text-red-500 transition-colors cursor-pointer"
										>
											<X className="size-3" />
										</button>
									</span>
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

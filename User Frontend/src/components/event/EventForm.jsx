import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
	Plus,
	Trash,
	UserPlus,
	FileImage,
	Sparkles,
	AlertCircle,
	X,
	Save,
	ChevronDown,
} from "lucide-react";
import { useEvents } from "../../context/EventContext";
import { getCurrentUser } from '../../services/authService';
import { getAllUsers } from "../../utils/selectors";
import api from "../../services/api";

const PRESET_BANNERS = [
	{
		name: "Tech / AI",
		url: "https://plus.unsplash.com/premium_photo-1683121710572-7723bd2e235d?q=80&w=1032&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
	},
	{
		name: "Hackathon",
		url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80",
	},
	{
		name: "Networking / Fair",
		url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
	},
	{
		name: "Design / UX",
		url: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80",
	},
];

// Helper to convert '04:00 PM' to '16:00'
const convert12to24 = (time12) => {
	if (!time12) return "";
	const match = time12.trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
	if (!match) return "";
	let [hoursStr, minutesStr, ampm] = match;
	let hours = parseInt(hoursStr, 10);
	if (ampm.toUpperCase() === "PM" && hours < 12) hours += 12;
	if (ampm.toUpperCase() === "AM" && hours === 12) hours = 0;
	const formattedHours = hours < 10 ? `0${hours}` : hours;
	return `${formattedHours}:${minutesStr}`;
};

// Helper to convert '16:00' to '04:00 PM'
const convert24to12 = (time24) => {
	if (!time24) return "";
	const [hoursStr, minutesStr] = time24.split(":");
	let hours = parseInt(hoursStr, 10);
	const ampm = hours >= 12 ? "PM" : "AM";
	hours = hours % 12;
	hours = hours ? hours : 12;
	const formattedHours = hours < 10 ? `0${hours}` : hours;
	return `${formattedHours}:${minutesStr} ${ampm}`;
};

export default function EventForm({
	event = null,
	isModal = false,
	onClose = () => { },
}) {
	const navigate = useNavigate();
	const { createEvent, updateEvent, loading, addToast } = useEvents();
	const currentUser = getCurrentUser();

	const isEditMode = !!event;

	const minDate = new Date();
	minDate.setDate(minDate.getDate() + 3);
	const minDateStr = minDate.toISOString().split('T')[0];

	const maxDate = new Date();
	maxDate.setMonth(maxDate.getMonth() + 1);
	const maxDateStr = maxDate.toISOString().split('T')[0];

	const [formData, setFormData] = useState(() => ({
		title: event?.title || "",
		description: event?.description || event?.about || "",
		date: event?.date || "",
		time: event?.time || "",
		mode: event?.mode || "Online",
		location: event?.location || "Online",
		maxCapacity: event?.maxCapacity || "",
		bannerImage: event?.bannerImage || PRESET_BANNERS[0].url,
		meetingLink: event?.meetingLink || "",
	}));

	const [isModeDropdownOpen, setIsModeDropdownOpen] = useState(false);
	const modeDropdownRef = useRef(null);

	useEffect(() => {
		const handleClickOutside = (event) => {
			if (modeDropdownRef.current && !modeDropdownRef.current.contains(event.target)) {
				setIsModeDropdownOpen(false);
			}
		};

		if (isModeDropdownOpen) {
			document.addEventListener('mousedown', handleClickOutside);
		}
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [isModeDropdownOpen]);

	const getInitialTimes = () => {
		let start = '';
		let end = '';
		if (event?.time) {
			const parts = event.time.includes(' – ')
				? event.time.split(' – ')
				: event.time.split('-');
			if (parts[0]) start = convert12to24(parts[0]);
			if (parts[1]) end = convert12to24(parts[1]);
		}
		return { start, end };
	};

	const initialTimes = getInitialTimes();
	const [startTime, setStartTime] = useState(initialTimes.start);
	const [endTime, setEndTime] = useState(initialTimes.end);

	const handleStartTimeChange = (val) => {
		setStartTime(val);
		const newTimeStr =
			val && endTime
				? `${convert24to12(val)} – ${convert24to12(endTime)}`
				: '';
		setFormData((prev) => ({
			...prev,
			time: newTimeStr,
		}));
		if (errors.time) {
			setErrors((prev) => ({ ...prev, time: null }));
		}
	};

	const handleEndTimeChange = (val) => {
		setEndTime(val);
		const newTimeStr =
			startTime && val
				? `${convert24to12(startTime)} – ${convert24to12(val)}`
				: '';
		setFormData((prev) => ({
			...prev,
			time: newTimeStr,
		}));
		if (errors.time) {
			setErrors((prev) => ({ ...prev, time: null }));
		}
	};

	const [errors, setErrors] = useState({});

	const [tempImage, setTempImage] = useState(null);
	const [showAdjuster, setShowAdjuster] = useState(false);
	const [zoom, setZoom] = useState(1);
	const [pan, setPan] = useState({ x: 0, y: 0 });
	const [isDragging, setIsDragging] = useState(false);
	const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

	// Agenda States
	const [enableAgenda, setEnableAgenda] = useState(() => {
		return !!(event?.agenda && event.agenda.length > 0);
	});
	const [agenda, setAgenda] = useState(() => {
		if (event?.agenda && event.agenda.length > 0) {
			return event.agenda.map(item => ({
				...item,
				time: item.time && (item.time.includes('AM') || item.time.includes('PM'))
					? convert12to24(item.time)
					: item.time || ''
			}));
		}
		return [{ time: '', description: '' }];
	});

	// Hosts & Speakers lookup states (only for Create view usually, but supported)
	const [searchQuery, setSearchQuery] = useState('');
	const [hosts, setHosts] = useState(() => {
		if (event?.hosts) return event.hosts;
		const currentUser = getCurrentUser();
		return currentUser
			? [
				{
					id: currentUser.id,
					name: currentUser.name,
					role: currentUser.designation || 'Alumni Host',
					avatar: currentUser.avatar || null,
				},
			]
			: [];
	});
	const [speakers, setSpeakers] = useState(() => event?.speakers || []);

	const [syncedUsers, setSyncedUsers] = useState([]);

	useEffect(() => {
		const fetchSyncedUsers = async () => {
			try {
				const res = await api.get('/api/connections/synced');
				setSyncedUsers(res.data || []);
			} catch (err) {
				console.error("Failed to fetch synced users for event creation:", err);
			}
		};
		fetchSyncedUsers();
	}, []);

	// Filter users from synced list who are not yet added as hosts or speakers
	const filteredSuggestions =
		searchQuery.trim() === ''
			? []
			: syncedUsers.filter(
				(u) =>
					u.name
						.toLowerCase()
						.includes(searchQuery.toLowerCase()) &&
					!hosts.some((h) => h.id === u.id) &&
					!speakers.some((s) => s.id === u.id),
			);

	const handleInputChange = (e) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: value,
			// Sync location if mode is Online
			location:
				name === "mode" && value === "Online"
					? "Online"
					: name === "location"
						? value
						: prev.location,
		}));
		if (errors[name]) {
			setErrors((prev) => ({ ...prev, [name]: null }));
		}
	};

	const handleModeChange = (value) => {
		setFormData((prev) => ({
			...prev,
			mode: value,
			// Sync location if mode is Online
			location: value === "Online" ? "Online" : prev.location,
		}));
		if (errors.mode) {
			setErrors((prev) => ({ ...prev, mode: null }));
		}
	};

	// File Upload Handler (Simulated base64 converter)
	const handleFileUpload = (e) => {
		const file = e.target.files[0];
		if (file) {
			if (file.size > 2 * 1024 * 1024) {
				addToast("Banner image must be under 2MB", "error");
				return;
			}
			const reader = new FileReader();
			reader.onloadend = () => {
				setTempImage(reader.result);
				setZoom(1);
				setPan({ x: 0, y: 0 });
				setShowAdjuster(true);
			};
			reader.readAsDataURL(file);
		}
	};

	// Agenda handlers
	const handleAgendaChange = (index, field, value) => {
		const updated = [...agenda];
		updated[index][field] = value;
		setAgenda(updated);
	};

	const addAgendaRow = () => {
		setAgenda([...agenda, { time: "", description: "" }]);
	};

	const removeAgendaRow = (index) => {
		if (agenda.length > 1) {
			setAgenda(agenda.filter((_, i) => i !== index));
		}
	};

	// Hosts/Speakers handlers
	const addParticipant = (user, type) => {
		const normalized = {
			id: user.id,
			name: user.name,
			role:
				user.info || (user.role === "alumni" ? "Alumni Host" : "Student Lead"),
			avatar: user.avatar || null,
		};

		if (type === "host") {
			setHosts([...hosts, normalized]);
		} else {
			setSpeakers([...speakers, normalized]);
		}
		setSearchQuery("");
	};

	const removeParticipant = (id, type) => {
		if (type === "host") {
			setHosts(hosts.filter((h) => h.id !== id));
		} else {
			setSpeakers(speakers.filter((s) => s.id !== id));
		}
	};

	// Validations
	const validateForm = () => {
		const tempErrors = {};
		if (!formData.title.trim()) tempErrors.title = "Topic Name is required";
		if (!formData.description.trim())
			tempErrors.description = "About description is required";

		if (!formData.date) {
			tempErrors.date = 'Date is required';
		} else {
			const minDate = new Date();
			minDate.setDate(minDate.getDate() + 3);
			const minDateStr = minDate.toISOString().split('T')[0];

			const maxDate = new Date();
			maxDate.setMonth(maxDate.getMonth() + 1);
			const maxDateStr = maxDate.toISOString().split('T')[0];

			if (formData.date < minDateStr || formData.date > maxDateStr) {
				tempErrors.date = `Date must be between ${minDateStr} and ${maxDateStr}`;
			}
		}
		if (!startTime || !endTime) {
			tempErrors.time = 'Both Start Time and End Time are required';
		} else if (startTime >= endTime) {
			tempErrors.time = 'End Time must be after Start Time';
		}

		// Validate agenda times if enabled
		if (enableAgenda) {
			for (let i = 0; i < agenda.length; i++) {
				const row = agenda[i];
				if (row.time.trim() !== "" && row.description.trim() !== "") {
					if (startTime && row.time < startTime) {
						tempErrors[`agenda_${i}_time`] = `Must be after Start Time (${convert24to12(startTime)})`;
					}
					if (endTime && row.time > endTime) {
						tempErrors[`agenda_${i}_time`] = `Must be before End Time (${convert24to12(endTime)})`;
					}
				}
			}
		}

		const capacity = parseInt(formData.maxCapacity, 10);
		if (isNaN(capacity) || capacity <= 0) {
			tempErrors.maxCapacity = "Capacity must be an integer greater than zero";
		}

		if (formData.mode === "Offline" && !formData.location.trim()) {
			tempErrors.location = "Location address is required for offline events";
		}

		setErrors(tempErrors);
		return Object.keys(tempErrors).length === 0;
	};

	const hasFormChanged = () => {
		if (!event) return false;
		
		const titleChanged = formData.title !== (event.title || "");
		const descChanged = formData.description !== (event.description || event.about || "");
		const dateChanged = formData.date !== (event.date || "");
		const modeChanged = formData.mode !== (event.mode || "Online");
		const locationChanged = formData.location !== (event.location || "Online");
		const capChanged = Number(formData.maxCapacity) !== (event.maxCapacity || event.capacity);
		const bannerChanged = formData.bannerImage !== (event.bannerImage || PRESET_BANNERS[0].url);
		const linkChanged = formData.meetingLink !== (event.meetingLink || "");
		
		const timeParts = getInitialTimes();
		const startTimeChanged = startTime !== timeParts.start;
		const endTimeChanged = endTime !== timeParts.end;
		
		const initialAgenda = event.agenda || [];
		const agendaCleaned = enableAgenda
			? agenda.filter((a) => a.time.trim() !== "" && a.description.trim() !== "")
			: [];
		const agendaChanged = JSON.stringify(agendaCleaned) !== JSON.stringify(initialAgenda);
		
		const hostsChanged = JSON.stringify(hosts) !== JSON.stringify(event.hosts || []);
		const speakersChanged = JSON.stringify(speakers) !== JSON.stringify(event.speakers || []);

		return (
			titleChanged ||
			descChanged ||
			dateChanged ||
			modeChanged ||
			locationChanged ||
			capChanged ||
			bannerChanged ||
			linkChanged ||
			startTimeChanged ||
			endTimeChanged ||
			agendaChanged ||
			hostsChanged ||
			speakersChanged
		);
	};

	// Submit
	const handleSubmit = async (e) => {
		e.preventDefault();
		const currentUser = getCurrentUser();
		if (currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date()) {
			addToast('Your account is suspended. Action disabled.', 'error');
			return;
		}
		if (!validateForm()) {
			addToast("Please fix the validation errors in the form", "error");
			return;
		}

		const payload = {
			title: formData.title,
			description: formData.description,
			date: formData.date,
			time: formData.time,
			mode: formData.mode,
			location: formData.location,
			maxCapacity: parseInt(formData.maxCapacity, 10),
			bannerImage: formData.bannerImage,
			meetingLink: formData.mode === "Online" ? formData.meetingLink : null,
			agenda: enableAgenda
				? agenda
					.filter((a) => a.time.trim() !== "" && a.description.trim() !== "")
					.map((a) => ({
						...a,
						time: a.time && a.time.includes(':') && !a.time.includes('AM') && !a.time.includes('PM')
							? convert24to12(a.time)
							: a.time
					}))
				: [],
			hosts:
				hosts.length > 0
					? hosts
					: [
						{
							id: "u_alumni_1",
							name: "Dr. Sarah Chen",
							role: "Director of Product at Google",
						},
					],
			speakers,
		};

		if (isEditMode) {
			const res = await updateEvent(event.id, payload);
			if (res.success) {
				onClose();
			}
		} else {
			const res = await createEvent(payload);
			if (res.success) {
				navigate("/events/my");
			}
		}
	};

	const formContent = (
		<form onSubmit={handleSubmit} className="space-y-6 text-left">
			{/* Banner upload section */}
			<div className="space-y-3">
				<label className="block text-sm font-black uppercase tracking-wider text-slate-700">
					Event Banner Image
				</label>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div className="relative h-40 rounded-2xl overflow-hidden border border-slate-350 bg-slate-100 flex items-center justify-center">
						{formData.bannerImage ? (
							<img
								src={formData.bannerImage}
								alt="Preview"
								className="h-full w-full object-cover"
							/>
						) : (
							<span className="text-xs text-slate-500">
								Banner Preview
							</span>
						)}
					</div>

					<div className="space-y-4">
						<div>
							<span className="block text-xs font-bold text-slate-500 mb-2">
								Choose from presets:
							</span>
							<div className="flex flex-wrap gap-2">
								{PRESET_BANNERS.map((pb) => (
									<button
										key={pb.name}
										type="button"
										onClick={() =>
											setFormData((p) => ({
												...p,
												bannerImage: pb.url,
											}))
										}
										className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${formData.bannerImage === pb.url
											? 'bg-cyan-500/20 text-cyan-700 border-cyan-400'
											: 'bg-white/40 border-slate-300 text-slate-700 hover:text-slate-900 hover:bg-slate-50'
											}`}
									>
										{pb.name}
									</button>
								))}
							</div>
						</div>

						<div className="relative">
							<label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white/40 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer transition-colors w-full justify-center">
								<FileImage size={14} />
								Upload Custom Image (Max 2MB)
								<input
									type="file"
									accept="image/*"
									onChange={handleFileUpload}
									className="hidden"
								/>
							</label>
						</div>
					</div>
				</div>
			</div>

			{/* Topic Name & About */}
			<div className="grid grid-cols-1 gap-6">
				<div className="space-y-1.5">
					<label className="block text-sm font-black uppercase tracking-wider text-slate-700">
						Topic Name
					</label>
					<input
						type="text"
						name="title"
						value={formData.title}
						onChange={handleInputChange}
						placeholder="e.g. AI Product Management Masterclass"
						className={`w-full bg-white/60 border rounded-xl py-3 px-4 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 ${errors.title
							? 'border-red-500 focus:ring-red-500/20'
							: 'border-slate-300 focus:border-cyan-500/50 focus:ring-cyan-500/20'
							}`}
					/>
					{errors.title && (
						<span className="text-xs text-red-400 flex items-center gap-1">
							<AlertCircle size={12} />
							{errors.title}
						</span>
					)}
				</div>

				<div className="space-y-1.5">
					<label className="block text-sm font-black uppercase tracking-wider text-slate-700">
						About Event
					</label>
					<textarea
						name="description"
						value={formData.description}
						onChange={handleInputChange}
						rows={4}
						placeholder="Enter details on what the event is about, target audience, prerequisites, etc."
						className={`w-full bg-white/60 border rounded-xl py-3 px-4 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 ${errors.description
							? 'border-red-500 focus:ring-red-500/20'
							: 'border-slate-300 focus:border-cyan-500/50 focus:ring-cyan-500/20'
							}`}
					/>
					{errors.description && (
						<span className="text-xs text-red-400 flex items-center gap-1">
							<AlertCircle size={12} />
							{errors.description}
						</span>
					)}
				</div>
			</div>

			{/* Date, Time, Mode & Capacity */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div className="space-y-1.5">
					<label className="block text-sm font-black uppercase tracking-wider text-slate-700">
						Date
					</label>
					<span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
						Choose Your Date
					</span>
					<input
						type="date"
						name="date"
						min={minDateStr}
						max={maxDateStr}
						value={formData.date}
						onChange={handleInputChange}
						className={`w-full bg-white/60 border rounded-xl py-3 px-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-1 ${errors.date
							? 'border-red-500 focus:ring-red-500/20'
							: 'border-slate-300 focus:border-cyan-500/50 focus:ring-cyan-500/20'
							}`}
					/>
					{errors.date && (
						<span className="text-xs text-red-400 flex items-center gap-1">
							<AlertCircle size={12} />
							{errors.date}
						</span>
					)}
				</div>

				<div className="space-y-1.5">
					<label className="block text-sm font-black uppercase tracking-wider text-slate-700">
						Time Range
					</label>
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-1">
							<span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
								Start Time
							</span>
							<input
								type="time"
								value={startTime}
								onChange={(e) =>
									handleStartTimeChange(e.target.value)
								}
								className={`w-full bg-white/60 border rounded-xl py-3 px-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-1 ${errors.time
									? 'border-red-500 focus:ring-red-500/20'
									: 'border-slate-300 focus:border-cyan-500/50 focus:ring-cyan-500/20'
									}`}
							/>
						</div>
						<div className="space-y-1">
							<span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
								End Time
							</span>
							<input
								type="time"
								value={endTime}
								onChange={(e) =>
									handleEndTimeChange(e.target.value)
								}
								className={`w-full bg-white/60 border rounded-xl py-3 px-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-1 ${errors.time
									? 'border-red-500 focus:ring-red-500/20'
									: 'border-slate-300 focus:border-cyan-500/50 focus:ring-cyan-500/20'
									}`}
							/>
						</div>
					</div>
					{errors.time && (
						<span className="text-xs text-red-400 flex items-center gap-1 mt-1">
							<AlertCircle size={12} />
							{errors.time}
						</span>
					)}
				</div>

				<div className="space-y-1.5">
					<label className="block text-sm font-black uppercase tracking-wider text-slate-700">
						Max Capacity
					</label>
					<input
						type="number"
						name="maxCapacity"
						value={formData.maxCapacity}
						onChange={handleInputChange}
						placeholder="e.g. 100"
						className={`w-full bg-white/60 border rounded-xl py-3 px-4 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 ${errors.maxCapacity
							? 'border-red-500 focus:ring-red-500/20'
							: 'border-slate-300 focus:border-cyan-500/50 focus:ring-cyan-500/20'
							}`}
					/>
					{errors.maxCapacity && (
						<span className="text-xs text-red-400 flex items-center gap-1">
							<AlertCircle size={12} />
							{errors.maxCapacity}
						</span>
					)}
				</div>

				<div className="space-y-1.5">
					<label className="block text-sm font-black uppercase tracking-wider text-slate-700">
						Event Mode
					</label>
					<div className="relative" ref={modeDropdownRef}>
						<button
							type="button"
							onClick={() => setIsModeDropdownOpen(!isModeDropdownOpen)}
							className="w-full bg-white/60 border border-slate-300 rounded-xl py-3 px-4 text-sm font-semibold text-slate-800 focus:outline-none focus:border-cyan-500/50 cursor-pointer flex items-center justify-between shadow-xs select-none transition-all duration-200"
						>
							<span>
								{formData.mode === 'Online' ? '💻 Online' : '📍 Offline'}
							</span>
							<ChevronDown size={16} className={`text-slate-600 transition-transform duration-200 ${isModeDropdownOpen ? 'rotate-180' : ''}`} />
						</button>

						{isModeDropdownOpen && (
							<div className="absolute left-0 right-0 mt-1 bg-white border border-slate-300 rounded-xl p-1.5 shadow-lg z-50 animate-in fade-in slide-in-from-top-2 duration-150 origin-top">
								<button
									type="button"
									onClick={() => {
										handleModeChange('Online');
										setIsModeDropdownOpen(false);
									}}
									className={`w-full text-left px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${formData.mode === 'Online'
										? 'bg-cyan-500/10 text-cyan-600 border-l-2 border-cyan-400'
										: 'text-slate-700 hover:bg-slate-100'
										}`}
								>
									💻 Online
								</button>
								<button
									type="button"
									onClick={() => {
										handleModeChange('Offline');
										setIsModeDropdownOpen(false);
									}}
									className={`w-full text-left px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer mt-1 ${formData.mode === 'Offline'
										? 'bg-cyan-500/10 text-cyan-600 border-l-2 border-cyan-400'
										: 'text-slate-700 hover:bg-slate-100'
										}`}
								>
									📍 Offline
								</button>
							</div>
						)}
					</div>
				</div>

				{formData.mode === 'Offline' ? (
					<div className="space-y-1.5 md:col-span-2">
						<label className="block text-sm font-black uppercase tracking-wider text-slate-700">
							Location Address
						</label>
						<input
							type="text"
							name="location"
							value={formData.location}
							onChange={handleInputChange}
							placeholder="e.g. Main Auditorium, Block A, Campus SKFGI"
							className={`w-full bg-white/60 border rounded-xl py-3 px-4 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 ${errors.location
								? 'border-red-500 focus:ring-red-500/20'
								: 'border-slate-300 focus:border-cyan-500/50 focus:ring-cyan-500/20'
								}`}
						/>
						{errors.location && (
							<span className="text-xs text-red-400 flex items-center gap-1">
								<AlertCircle size={12} />
								{errors.location}
							</span>
						)}
					</div>
				) : (
					<div className="space-y-1.5 md:col-span-2">
						<label className="block text-sm font-black uppercase tracking-wider text-slate-700">
							Meeting Link URL (Optional)
						</label>
						<input
							type="text"
							name="meetingLink"
							value={formData.meetingLink}
							onChange={handleInputChange}
							placeholder="https://meet.google.com/..."
							className="w-full bg-white/60 border border-slate-300 rounded-xl py-3 px-4 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/30"
						/>
					</div>
				)}
			</div>

			{/* Agenda Section */}
			<div className="space-y-4 border-t border-slate-200 pt-6">
				<div className="flex items-center justify-between">
					<label className="block text-sm font-black uppercase tracking-wider text-slate-700">
						Event Agenda
					</label>
					<div className="flex items-center gap-2">
						<span className="text-xs text-slate-500 font-bold">
							Enable Agenda:
						</span>
						<button
							type="button"
							onClick={() => setEnableAgenda(!enableAgenda)}
							className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${enableAgenda ? 'bg-cyan-500' : 'bg-slate-300'
								}`}
						>
							<span
								className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${enableAgenda
									? 'translate-x-5'
									: 'translate-x-0'
									}`}
							/>
						</button>
					</div>
				</div>

				{enableAgenda && (
					<div className="space-y-3">
						{agenda.map((row, index) => (
							<div
								key={index}
								className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-white/55 p-3 rounded-2xl border border-slate-200"
							>
								<div className="w-full sm:w-1/4">
									<input
										type="time"
										value={row.time}
										min={startTime}
										max={endTime}
										disabled={!startTime || !endTime}
										onChange={(e) =>
											handleAgendaChange(
												index,
												'time',
												e.target.value,
											)
										}
										className={`w-full bg-white/70 border rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 ${
											errors[`agenda_${index}_time`]
												? 'border-red-500 focus:ring-red-500/20'
												: 'border-slate-300 focus:border-cyan-500/50 focus:ring-cyan-500/20'
										}`}
									/>
									{errors[`agenda_${index}_time`] && (
										<span className="text-[10px] text-red-500 mt-1 block">
											{errors[`agenda_${index}_time`]}
										</span>
									)}
								</div>
								<input
									type="text"
									value={row.description}
									onChange={(e) =>
										handleAgendaChange(
											index,
											'description',
											e.target.value,
										)
									}
									placeholder="e.g. Opening remarks & introductions"
									className="flex-1 w-full bg-white/70 border border-slate-300 rounded-xl py-2 px-3 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/50"
								/>
								<button
									type="button"
									onClick={() => removeAgendaRow(index)}
									disabled={agenda.length === 1}
									className="p-2 border border-slate-200 hover:border-red-500/30 hover:bg-red-50/55 text-red-500 rounded-xl cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
								>
									<Trash size={14} />
								</button>
							</div>
						))}

						<button
							type="button"
							onClick={addAgendaRow}
							className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-slate-350 hover:border-cyan-550 hover:text-cyan-600 text-slate-500 text-xs font-bold cursor-pointer transition-colors"
						>
							<Plus size={12} />
							Add Agenda Item
						</button>
					</div>
				)}
			</div>

			{/* Hosts & Speakers Selection (only shown/used in full page view) */}
			{!isModal && (
				<div className="space-y-4 border-t border-slate-200 pt-6">
					<label className="block text-sm font-black uppercase tracking-wider text-slate-700">
						Hosts & Speakers Selection
					</label>

					<div className="space-y-3">
						{hosts.length > 0 && (
							<div className="flex flex-wrap gap-2 items-center">
								<span className="text-xs font-extrabold text-slate-500 mr-1">
									Hosts:
								</span>
								{hosts.map((h) => (
									<div
										key={h.id}
										className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/30 pl-1.5 pr-3 py-1 rounded-full text-xs font-bold text-cyan-700"
									>
										{h.avatar ? (
											<img src={h.avatar} className="w-5 h-5 rounded-full object-cover shrink-0" />
										) : (
											<div className="w-5 h-5 rounded-full bg-cyan-500 text-white flex items-center justify-center text-[8px] shrink-0 font-semibold">
												{h.name ? h.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '?'}
											</div>
										)}
										<div className="flex flex-col text-left">
											<span>{h.name}</span>
											<span className="text-[8px] text-cyan-600 font-medium leading-none">{h.role}</span>
										</div>
										{h.id !== currentUser?.id && (
											<button
												type="button"
												onClick={() =>
													removeParticipant(
														h.id,
														'host',
													)
												}
												className="text-cyan-650 hover:text-cyan-900 ml-1 cursor-pointer font-black text-sm leading-none"
											>
												×
											</button>
										)}
									</div>
								))}
							</div>
						)}

						{speakers.length > 0 && (
							<div className="flex flex-wrap gap-2 items-center">
								<span className="text-xs font-extrabold text-slate-500 mr-1">
									Speakers:
								</span>
								{speakers.map((s) => (
									<div
										key={s.id}
										className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 pl-1.5 pr-3 py-1 rounded-full text-xs font-bold text-indigo-700"
									>
										{s.avatar ? (
											<img src={s.avatar} className="w-5 h-5 rounded-full object-cover shrink-0" />
										) : (
											<div className="w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[8px] shrink-0 font-semibold">
												{s.name ? s.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '?'}
											</div>
										)}
										<div className="flex flex-col text-left">
											<span>{s.name}</span>
											<span className="text-[8px] text-indigo-650 font-medium leading-none">{s.role}</span>
										</div>
										<button
											type="button"
											onClick={() =>
												removeParticipant(
													s.id,
													'speaker',
												)
											}
											className="text-indigo-650 hover:text-indigo-900 ml-1 cursor-pointer font-black text-sm leading-none"
										>
											×
										</button>
									</div>
								))}
							</div>
						)}
					</div>

					<div className="relative">
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Search synced users to add as hosts or speakers..."
							className="w-full bg-white/60 border border-slate-300 rounded-xl py-3 px-4 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/30"
						/>
						{filteredSuggestions.length > 0 && (
							<div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-350 rounded-2xl shadow-2xl overflow-hidden z-20 max-h-52 overflow-y-auto">
								{filteredSuggestions.map((user) => (
									<div
										key={user.id}
										className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 border-b border-slate-100 last:border-b-0 transition-colors"
									>
										<div className="flex items-center gap-3">
											{user.avatar ? (
												<img
													src={user.avatar}
													alt={user.name}
													className="h-8 w-8 rounded-full object-cover shrink-0"
												/>
											) : (
												<div className="h-8 w-8 rounded-full bg-linear-to-br from-violet-400 to-indigo-600 flex items-center justify-center text-white font-semibold text-[10px] shrink-0">
													{user.name
														? user.name
																.split(' ')
																.map((w) => w[0])
																.join('')
																.slice(0, 2)
																.toUpperCase()
														: '?'}
												</div>
											)}
											<div className="text-left">
												<p className="text-xs font-bold text-slate-800 leading-none">
													{user.name}
												</p>
												<span className="text-[10px] text-slate-500 capitalize font-medium">
													{user.role} •{' '}
													{user.info || 'Member'}
												</span>
											</div>
										</div>
										<div className="flex gap-1.5">
											<button
												type="button"
												onClick={() =>
													addParticipant(
														user,
														'host',
													)
												}
												className="px-2 py-1 bg-cyan-500/10 hover:bg-cyan-600 text-cyan-650 hover:text-white rounded-lg text-[10px] font-black tracking-wider transition-colors cursor-pointer flex items-center gap-1"
											>
												<UserPlus size={8} />+ Host
											</button>
											<button
												type="button"
												onClick={() =>
													addParticipant(
														user,
														'speaker',
													)
												}
												className="px-2 py-1 bg-indigo-500/10 hover:bg-indigo-600 text-indigo-650 hover:text-white rounded-lg text-[10px] font-black tracking-wider transition-colors cursor-pointer flex items-center gap-1"
											>
												<UserPlus size={8} />+ Speaker
											</button>
										</div>
									</div>
								))}
							</div>
						)}
					</div>
				</div>
			)}

			{/* Action Buttons */}
			<div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
				<button
					type="button"
					onClick={isModal ? onClose : () => navigate('/events')}
					className="px-5 py-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-xs font-bold transition-colors cursor-pointer"
				>
					Cancel
				</button>
				<button
					type="submit"
					disabled={event?.status === 'rejected' && !hasFormChanged()}
					className={`px-6 py-3 rounded-xl font-black text-xs transition-all shadow-[0_4px_20px_rgba(6,182,212,0.25)] cursor-pointer ${
						(currentUser && currentUser.suspendedUntil && new Date(currentUser.suspendedUntil) > new Date())
							? 'opacity-50 cursor-not-allowed bg-slate-200 text-slate-400'
							: (event?.status === 'rejected' && !hasFormChanged())
								? 'opacity-50 cursor-not-allowed bg-slate-200 text-slate-400 shadow-none'
								: 'bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 hover:scale-[1.02]'
					}`}
				>
					{loading
						? 'Saving...'
						: event?.status === 'rejected'
							? 'Re-request Event Approval'
							: isEditMode
								? 'Save Changes'
								: 'Request Event Approval'}
				</button>
			</div>
		</form>
	);

	const renderAdjuster = () => {
		if (!showAdjuster || !tempImage) return null;
		return (
			<div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
				<div className="bg-white border border-slate-300 p-6 rounded-3xl w-full max-w-lg shadow-2xl space-y-6">
					<div className="flex items-center justify-between pb-3 border-b border-slate-200">
						<h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
							<Sparkles className="text-cyan-400 size-5" />
							Adjust Banner Image
						</h3>
						<button
							type="button"
							onClick={() => {
								setShowAdjuster(false);
								setTempImage(null);
							}}
							className="text-slate-400 hover:text-slate-700 p-1"
						>
							<X size={18} />
						</button>
					</div>

					<p className="text-xs text-slate-500 font-semibold leading-relaxed">
						Drag the image to adjust its position. Use the slider
						below to zoom.
					</p>

					<div
						className="relative w-full bg-slate-100 border border-slate-300 rounded-2xl overflow-hidden cursor-move select-none"
						style={{ height: '192px' }}
						onMouseDown={(e) => {
							setIsDragging(true);
							setDragStart({
								x: e.clientX - pan.x,
								y: e.clientY - pan.y,
							});
						}}
						onMouseMove={(e) => {
							if (!isDragging) return;
							setPan({
								x: e.clientX - dragStart.x,
								y: e.clientY - dragStart.y,
							});
						}}
						onMouseUp={() => setIsDragging(false)}
						onMouseLeave={() => setIsDragging(false)}
						onTouchStart={(e) => {
							if (e.touches.length === 1) {
								setIsDragging(true);
								const touch = e.touches[0];
								setDragStart({
									x: touch.clientX - pan.x,
									y: touch.clientY - pan.y,
								});
							}
						}}
						onTouchMove={(e) => {
							if (!isDragging || e.touches.length !== 1) return;
							const touch = e.touches[0];
							setPan({
								x: touch.clientX - dragStart.x,
								y: touch.clientY - dragStart.y,
							});
						}}
						onTouchEnd={() => setIsDragging(false)}
					>
						<img
							src={tempImage}
							alt="Adjust preview"
							draggable="false"
							className="absolute max-w-none origin-center select-none pointer-events-none"
							style={{
								transform: `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
								top: '50%',
								left: '50%',
								height: '100%',
							}}
						/>
						<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[140px] border-2 border-dashed border-cyan-400/80 rounded-lg pointer-events-none shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]" />
					</div>

					<div className="space-y-2">
						<div className="flex justify-between items-center text-xs font-bold text-slate-500">
							<span>Zoom Level:</span>
							<span className="text-cyan-600">
								{Math.round(zoom * 100)}%
							</span>
						</div>
						<input
							type="range"
							min="1"
							max="3"
							step="0.02"
							value={zoom}
							onChange={(e) =>
								setZoom(parseFloat(e.target.value))
							}
							className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-500"
						/>
					</div>

					<div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
						<button
							type="button"
							onClick={() => {
								setShowAdjuster(false);
								setTempImage(null);
							}}
							className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
						>
							Cancel
						</button>
						<button
							type="button"
							onClick={() => {
								const img = new Image();
								img.onload = () => {
									const canvas =
										document.createElement('canvas');
									const cropWidth = 800;
									const cropHeight = 400;
									canvas.width = cropWidth;
									canvas.height = cropHeight;
									const ctx = canvas.getContext('2d');

									ctx.fillStyle = '#0f172a';
									ctx.fillRect(0, 0, cropWidth, cropHeight);

									// Crop box dimensions on screen
									const cropBoxWidth = 280;
									const cropBoxHeight = 140;

									// The image height on screen is exactly 192px (container height)
									const screenImgHeight = 192 * zoom;
									const screenImgWidth =
										screenImgHeight *
										(img.width / img.height);

									// Scale factor from screen crop box to canvas (canvas is 800x400, crop box is 280x140)
									const scaleX = cropWidth / cropBoxWidth;
									const scaleY = cropHeight / cropBoxHeight;

									// Image dimensions on canvas
									const canvasImgWidth =
										screenImgWidth * scaleX;
									const canvasImgHeight =
										screenImgHeight * scaleY;

									// Image center on canvas (panned relative to canvas center)
									const canvasImgCenterX =
										cropWidth / 2 + pan.x * scaleX;
									const canvasImgCenterY =
										cropHeight / 2 + pan.y * scaleY;

									// Top-left corner of the image on the canvas
									const x =
										canvasImgCenterX - canvasImgWidth / 2;
									const y =
										canvasImgCenterY - canvasImgHeight / 2;

									ctx.drawImage(
										img,
										x,
										y,
										canvasImgWidth,
										canvasImgHeight,
									);

									const croppedBase64 = canvas.toDataURL(
										'image/jpeg',
										0.9,
									);
									setFormData((prev) => ({
										...prev,
										bannerImage: croppedBase64,
									}));
									setShowAdjuster(false);
									setTempImage(null);
									addToast(
										'Banner adjusted and applied successfully!',
										'success',
									);
								};
								img.src = tempImage;
							}}
							className="px-5 py-2.5 rounded-xl bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-black text-xs transition-colors cursor-pointer"
						>
							Apply Crop
						</button>
					</div>
				</div>
			</div>
		);
	};

	if (isModal) {
		return (
			<>
				<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
					<div className="relative bg-white border border-slate-350 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 md:p-8 animate-in zoom-in-95 duration-200">
						{/* Modal Header */}
						<div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
							<h3 className="text-xl font-black text-slate-850 flex items-center gap-2">
								<Save className="text-cyan-500 size-5" />
								Edit Event Details
							</h3>
							<button
								onClick={onClose}
								className="p-1 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-500 hover:text-slate-800 cursor-pointer"
							>
								<X size={18} />
							</button>
						</div>
						{formContent}
					</div>
				</div>
				{renderAdjuster()}
			</>
		);
	}

	return (
		<>
			<div className="bg-white/45 backdrop-blur-xl border border-white/40  rounded-3xl p-6 md:p-8 shadow-2xl max-w-4xl mx-auto space-y-8">
				<div>
					<h2 className="text-2xl font-black text-slate-850 flex items-center gap-2">
						<Sparkles className="text-cyan-600 size-6" />
						Create Event Request
					</h2>
					<p className="text-slate-600 text-sm font-semibold mt-1">
						Fill out the details below. Events created by Alumni are
						sent to the administrator panel for approval.
					</p>
				</div>
				{formContent}
			</div>
			{renderAdjuster()}
		</>
	);
}

import { useState, useRef } from 'react';
import { Plus, X, Save, Globe, FileText, BookOpen, Award, Upload, Link as LinkIcon, Paperclip } from 'lucide-react';
import api from '../../services/api';
import FeatureItem from './FeatureItem';

export default function FeaturedSection({ featuredItems = [], isOwner, onSave, addToast, mobile = false }) {
	const [isAdding, setIsAdding] = useState(false);
	const [expanded, setExpanded] = useState(false);
	const [newItem, setNewItem] = useState({
		type: 'Project',
		title: '',
		description: '',
		linkText: 'View Project',
		url: '',
		attachmentName: '',
		attachmentData: '',
		inputMode: 'link' // 'link' or 'attachment'
	});
	const [isSaving, setIsSaving] = useState(false);
	const fileInputRef = useRef(null);
	const mobileFileInputRef = useRef(null);

	const items = featuredItems.length > 0 ? featuredItems : [];

	const handleAddClick = () => {
		if (items.length >= 3) {
			addToast?.('Maximum 3 features allowed', 'error');
			return;
		}
		setNewItem({
			type: 'Project',
			title: '',
			description: '',
			linkText: 'View Project',
			url: '',
			attachmentName: '',
			attachmentData: '',
			inputMode: 'link'
		});
		setIsAdding(true);
	};

	const handleFileSelect = (e, isMobile = false) => {
		const file = e.target.files?.[0];
		if (!file) return;

		// Max 10MB
		if (file.size > 10 * 1024 * 1024) {
			addToast?.('File must be under 10MB', 'error');
			return;
		}

		const allowedTypes = [
			'application/pdf',
			'image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp',
			'application/msword',
			'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
			'application/vnd.ms-powerpoint',
			'application/vnd.openxmlformats-officedocument.presentationml.presentation',
			'text/plain'
		];

		if (!allowedTypes.includes(file.type)) {
			addToast?.('Unsupported file type. Use PDF, image, DOC, PPT, or TXT.', 'error');
			return;
		}

		const reader = new FileReader();
		reader.onload = () => {
			setNewItem(prev => ({
				...prev,
				attachmentName: file.name,
				attachmentData: reader.result,
				url: '' // clear URL when attachment is added
			}));
		};
		reader.readAsDataURL(file);
	};

	const removeAttachment = () => {
		setNewItem(prev => ({
			...prev,
			attachmentName: '',
			attachmentData: ''
		}));
		if (fileInputRef.current) fileInputRef.current.value = '';
		if (mobileFileInputRef.current) mobileFileInputRef.current.value = '';
	};

	const saveNewFeature = async () => {
		if (!newItem.title.trim()) {
			addToast?.('Title is required', 'warning');
			return;
		}
		if (!newItem.description.trim()) {
			addToast?.('Description is required', 'warning');
			return;
		}
		// Between link and attachment one must be present
		if (!newItem.url.trim() && !newItem.attachmentData) {
			addToast?.('Link or attachment is mandatory', 'warning');
			return;
		}

		const itemToSave = {
			type: newItem.type,
			title: newItem.title,
			description: newItem.description,
			linkText: newItem.linkText,
			url: newItem.url,
			attachmentName: newItem.attachmentName,
			attachmentData: newItem.attachmentData
		};

		const updatedItems = [...items, itemToSave];
		setIsSaving(true);
		try {
			const res = await api.patch('/api/profile/update', {
				section: 'featured',
				data: { featuredItems: updatedItems }
			});
			if (res.data) {
				onSave(res.data);
				addToast?.('Feature added', 'success');
				setIsAdding(false);
			}
		} catch (err) {
			console.error('Error adding featured item:', err);
			addToast?.('Failed to add featured item', 'error');
		} finally {
			setIsSaving(false);
		}
	};

	const handleUpdateFeature = async (index, updatedItem) => {
		const updatedItems = [...items];
		updatedItems[index] = updatedItem;
		try {
			const res = await api.patch('/api/profile/update', {
				section: 'featured',
				data: { featuredItems: updatedItems }
			});
			if (res.data) {
				onSave(res.data);
			}
		} catch (err) {
			console.error('Error updating featured item:', err);
			addToast?.('Failed to update featured item', 'error');
		}
	};

	const handleDeleteFeature = async (index) => {
		const updatedItems = items.filter((_, idx) => idx !== index);
		try {
			const res = await api.patch('/api/profile/update', {
				section: 'featured',
				data: { featuredItems: updatedItems }
			});
			if (res.data) {
				onSave(res.data);
				addToast?.('Feature deleted', 'success');
			}
		} catch (err) {
			console.error('Error deleting featured item:', err);
			addToast?.('Failed to delete featured item', 'error');
		}
	};

	// AddFeatureForm has been moved to top-level to prevent re-creation of component on every keystroke

	if (mobile) {
		const visibleItems = expanded ? items.slice(0, 3) : items.slice(0, 1);
		return (
			<div className="block xl:hidden bg-white rounded-2xl shadow-sm border border-cyan-200/40 p-5 space-y-4">
				<div className="flex items-center justify-between">
					<h2 className="text-base font-bold text-gray-950">Featured</h2>
					{isOwner && (
						<button
							onClick={handleAddClick}
							className="p-1.5 rounded-lg text-cyan-600 bg-cyan-50 hover:bg-cyan-100 transition-colors duration-200 cursor-pointer"
							title="Add Featured Item"
						>
							<Plus className="size-4" />
						</button>
					)}
				</div>

				<div className="space-y-4">
					{isAdding && (
						<AddFeatureForm
							isMobileView={true}
							inputRef={mobileFileInputRef}
							newItem={newItem}
							setNewItem={setNewItem}
							setIsAdding={setIsAdding}
							isSaving={isSaving}
							saveNewFeature={saveNewFeature}
							handleFileSelect={handleFileSelect}
							removeAttachment={removeAttachment}
						/>
					)}

					{items.length === 0 && !isAdding ? (
						<div className="text-center py-6 border-2 border-dashed border-gray-100 rounded-2xl bg-white/50">
							<p className="text-xs text-gray-400">No featured items highlighted yet.</p>
						</div>
					) : (
						visibleItems.map((item, idx) => (
							<FeatureItem
								key={idx}
								item={item}
								index={idx}
								isOwner={isOwner}
								onUpdate={handleUpdateFeature}
								onDelete={handleDeleteFeature}
								addToast={addToast}
							/>
						))
					)}

					{!isAdding && items.length > 1 && (
						<button
							onClick={() => setExpanded(!expanded)}
							className="w-full flex items-center justify-center gap-1.5 py-2 text-cyan-600 hover:text-cyan-700 bg-cyan-50/50 hover:bg-cyan-100/50 text-xs font-semibold rounded-xl border border-cyan-200/30 transition-all duration-200 cursor-pointer"
						>
							<span>{expanded ? 'Show Less' : `Show More (${items.length - 1})`}</span>
						</button>
					)}
				</div>
			</div>
		);
	}

	return (
		<aside className="hidden xl:block w-[300px] h-screen sticky top-0 overflow-y-auto px-4 py-6 border-l border-gray-200/60 bg-white/70 backdrop-blur-xl shadow-[-4px_0_24px_rgba(0,0,0,0.01)] shrink-0">
			<div className="flex items-center justify-between mb-5">
				<h2 className="text-base font-bold text-gray-900">Featured</h2>
				{isOwner && (
					<button
						onClick={handleAddClick}
						className="p-1.5 rounded-lg text-cyan-600 bg-cyan-50 hover:bg-cyan-100 transition-colors duration-200 cursor-pointer"
						title="Add Featured Item"
					>
						<Plus className="size-4" />
					</button>
				)}
			</div>

			<div className="space-y-4">
				{isAdding && (
					<AddFeatureForm
						isMobileView={false}
						inputRef={fileInputRef}
						newItem={newItem}
						setNewItem={setNewItem}
						setIsAdding={setIsAdding}
						isSaving={isSaving}
						saveNewFeature={saveNewFeature}
						handleFileSelect={handleFileSelect}
						removeAttachment={removeAttachment}
					/>
				)}

				{items.length === 0 && !isAdding ? (
					<div className="text-center py-8 border-2 border-dashed border-gray-100 rounded-2xl bg-white/50">
						<p className="text-xs text-gray-400">No featured items highlighted yet.</p>
					</div>
				) : (
					items.map((item, idx) => (
						<FeatureItem
							key={idx}
							item={item}
							index={idx}
							isOwner={isOwner}
							onUpdate={handleUpdateFeature}
							onDelete={handleDeleteFeature}
							addToast={addToast}
						/>
					))
				)}
			</div>
		</aside>
	);
}

function AddFeatureForm({
	isMobileView = false,
	inputRef,
	newItem,
	setNewItem,
	setIsAdding,
	isSaving,
	saveNewFeature,
	handleFileSelect,
	removeAttachment
}) {
	return (
		<div className="bg-gray-50 border-2 border-dashed border-cyan-200 p-4 rounded-2xl space-y-3 animate-in slide-in-from-top-2 duration-200">
			<div className="flex justify-between items-center">
				<span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-600">
					New Feature
				</span>
				<button
					onClick={() => setIsAdding(false)}
					className="p-1 rounded-md text-gray-400 hover:text-gray-600 cursor-pointer"
				>
					<X className="size-3.5" />
				</button>
			</div>

			<div className="space-y-2">
				<div>
					<select
						value={newItem.type}
						onChange={e => setNewItem(prev => ({
							...prev,
							type: e.target.value,
							linkText: e.target.value === 'Resume' ? 'Download CV' : (e.target.value === 'Article' ? 'Read Article' : 'View Project')
						}))}
						className="w-full text-xs rounded-lg border border-gray-200 px-2 py-1.5 focus:outline-none focus:border-cyan-500 bg-white"
					>
						<option value="Project">Project</option>
						<option value="Resume">Resume</option>
						<option value="Article">Article</option>
						<option value="Award">Award</option>
					</select>
				</div>

				<div>
					<input
						type="text"
						placeholder="Title"
						value={newItem.title}
						onChange={e => setNewItem(prev => ({ ...prev, title: e.target.value }))}
						className="w-full text-xs rounded-lg border border-gray-200 px-2 py-1.5 focus:outline-none focus:border-cyan-500 bg-white"
					/>
				</div>

				<div>
					<textarea
						placeholder="Description..."
						rows={2}
						value={newItem.description}
						onChange={e => setNewItem(prev => ({ ...prev, description: e.target.value }))}
						className="w-full text-xs rounded-lg border border-gray-200 px-2 py-1.5 focus:outline-none focus:border-cyan-500 bg-white"
					/>
				</div>

				{/* Link / Attachment Toggle */}
				<div className="flex items-center gap-1 bg-gray-100 p-0.5 rounded-lg">
					<button
						type="button"
						onClick={() => setNewItem(prev => ({ ...prev, inputMode: 'link' }))}
						className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
							newItem.inputMode === 'link'
								? 'bg-white text-cyan-700 shadow-sm'
								: 'text-gray-500 hover:text-gray-700'
						}`}
					>
						<LinkIcon className="size-3" />
						<span>Link</span>
					</button>
					<button
						type="button"
						onClick={() => setNewItem(prev => ({ ...prev, inputMode: 'attachment' }))}
						className={`flex-1 flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
							newItem.inputMode === 'attachment'
								? 'bg-white text-cyan-700 shadow-sm'
								: 'text-gray-500 hover:text-gray-700'
						}`}
					>
						<Paperclip className="size-3" />
						<span>Attachment</span>
					</button>
				</div>

				{newItem.inputMode === 'link' ? (
					<div>
						<input
							type="text"
							placeholder="https://..."
							value={newItem.url}
							onChange={e => setNewItem(prev => ({ ...prev, url: e.target.value }))}
							className="w-full text-xs rounded-lg border border-gray-200 px-2 py-1.5 focus:outline-none focus:border-cyan-500 bg-white"
						/>
					</div>
				) : (
					<div>
						<input
							ref={inputRef}
							type="file"
							accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.doc,.docx,.ppt,.pptx,.txt"
							onChange={(e) => handleFileSelect(e, isMobileView)}
							className="hidden"
						/>
						{newItem.attachmentData ? (
							<div className="flex items-center gap-2 bg-white border border-cyan-200 rounded-lg px-3 py-2">
								<Paperclip className="size-3.5 text-cyan-600 shrink-0" />
								<span className="text-xs text-gray-700 truncate flex-1 font-medium">{newItem.attachmentName}</span>
								<button
									type="button"
									onClick={removeAttachment}
									className="p-0.5 rounded text-gray-400 hover:text-red-500 cursor-pointer shrink-0"
								>
									<X className="size-3.5" />
								</button>
							</div>
						) : (
							<button
								type="button"
								onClick={() => inputRef.current?.click()}
								className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-200 hover:border-cyan-300 rounded-lg text-xs text-gray-500 hover:text-cyan-600 transition-colors cursor-pointer bg-white"
							>
								<Upload className="size-4" />
								<span>Choose File (PDF, Image, DOC — max 10MB)</span>
							</button>
						)}
					</div>
				)}

				<button
					onClick={saveNewFeature}
					disabled={isSaving}
					className="w-full flex items-center justify-center gap-1.5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-all active:scale-97"
				>
					<Save className="size-3.5" />
					<span>{isSaving ? 'Adding...' : 'Add Feature'}</span>
				</button>
			</div>
		</div>
	);
}

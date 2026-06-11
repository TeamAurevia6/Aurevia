import { useState, useRef } from 'react';
import { ExternalLink, Edit2, Trash2, Save, X, Globe, FileText, BookOpen, Award, Upload, Download, Paperclip, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';

export default function FeatureItem({ item, index, isOwner, onUpdate, onDelete, addToast }) {
	const [isEditing, setIsEditing] = useState(false);
	const [editItem, setEditItem] = useState({
		type: item.type || 'Project',
		title: item.title || '',
		description: item.description || '',
		linkText: item.linkText || 'View Project',
		url: item.url || '',
		attachmentName: item.attachmentName || '',
		attachmentData: item.attachmentData || '',
		inputMode: item.attachmentData ? 'attachment' : 'link'
	});
	const editFileInputRef = useRef(null);

	const getIcon = (type) => {
		switch (type?.toLowerCase()) {
			case 'project':
				return Globe;
			case 'resume':
				return FileText;
			case 'article':
				return BookOpen;
			default:
				return Award;
		}
	};

	const isImage = (dataUrl) => {
		return dataUrl && (dataUrl.startsWith('data:image/'));
	};

	const getFileExtension = (filename) => {
		if (!filename) return '';
		return filename.split('.').pop()?.toLowerCase() || '';
	};

	const handleFileSelect = (e) => {
		const file = e.target.files?.[0];
		if (!file) return;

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
			setEditItem(prev => ({
				...prev,
				attachmentName: file.name,
				attachmentData: reader.result,
				url: '' // clear URL when attachment is added
			}));
		};
		reader.readAsDataURL(file);
	};

	const removeAttachment = () => {
		setEditItem(prev => ({
			...prev,
			attachmentName: '',
			attachmentData: ''
		}));
		if (editFileInputRef.current) editFileInputRef.current.value = '';
	};

	const handleDownload = (data, filename) => {
		const link = document.createElement('a');
		link.href = data;
		link.download = filename || 'attachment';
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};

	const handleSave = () => {
		if (!editItem.title.trim()) {
			addToast?.('Title is required', 'warning');
			return;
		}
		if (!editItem.description.trim()) {
			addToast?.('Description is required', 'warning');
			return;
		}
		// Between link and attachment one must be present
		if (!editItem.url.trim() && !editItem.attachmentData) {
			addToast?.('Link or attachment is mandatory', 'warning');
			return;
		}

		const itemToSave = {
			type: editItem.type,
			title: editItem.title,
			description: editItem.description,
			linkText: editItem.linkText,
			url: editItem.url,
			attachmentName: editItem.attachmentName,
			attachmentData: editItem.attachmentData
		};

		onUpdate(index, itemToSave);
		setIsEditing(false);
		addToast?.('Feature updated successfully', 'success');
	};

	const handleCancel = () => {
		setEditItem({
			type: item.type || 'Project',
			title: item.title || '',
			description: item.description || '',
			linkText: item.linkText || 'View Project',
			url: item.url || '',
			attachmentName: item.attachmentName || '',
			attachmentData: item.attachmentData || '',
			inputMode: item.attachmentData ? 'attachment' : 'link'
		});
		setIsEditing(false);
	};

	const Icon = getIcon(editItem.type);

	if (isEditing) {
		return (
			<div className="bg-white border border-cyan-200 p-4 rounded-2xl shadow-sm space-y-3 animate-in fade-in duration-200">
				<div className="flex justify-between items-center">
					<span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-600 bg-cyan-50 px-2 py-0.5 rounded-md">
						Inline Editing
					</span>
					<div className="flex gap-1">
						<button
							onClick={handleSave}
							className="p-1 rounded-lg text-green-600 hover:bg-green-50 cursor-pointer"
							title="Save Inline"
						>
							<Save className="size-4" />
						</button>
						<button
							onClick={handleCancel}
							className="p-1 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
							title="Cancel"
						>
							<X className="size-4" />
						</button>
					</div>
				</div>

				<div className="space-y-2.5">
					<div>
						<label className="block text-[10px] font-bold text-gray-500 mb-0.5">Type</label>
						<select
							value={editItem.type}
							onChange={e => setEditItem(prev => ({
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
						<label className="block text-[10px] font-bold text-gray-500 mb-0.5">Title</label>
						<input
							type="text"
							value={editItem.title}
							onChange={e => setEditItem(prev => ({ ...prev, title: e.target.value }))}
							className="w-full text-xs rounded-lg border border-gray-200 px-2 py-1.5 focus:outline-none focus:border-cyan-500 bg-white"
						/>
					</div>

					<div>
						<label className="block text-[10px] font-bold text-gray-500 mb-0.5">Description</label>
						<textarea
							rows={2}
							value={editItem.description}
							onChange={e => setEditItem(prev => ({ ...prev, description: e.target.value }))}
							className="w-full text-xs rounded-lg border border-gray-200 px-2 py-1.5 focus:outline-none focus:border-cyan-500 bg-white"
						/>
					</div>

					{/* Link / Attachment Toggle */}
					<div>
						<label className="block text-[10px] font-bold text-gray-500 mb-1">Link / Attachment</label>
						<div className="flex items-center gap-1 bg-gray-100 p-0.5 rounded-lg mb-2">
							<button
								type="button"
								onClick={() => setEditItem(prev => ({ ...prev, inputMode: 'link' }))}
								className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
									editItem.inputMode === 'link'
										? 'bg-white text-cyan-700 shadow-sm'
										: 'text-gray-500 hover:text-gray-700'
								}`}
							>
								<LinkIcon className="size-3" />
								<span>Link</span>
							</button>
							<button
								type="button"
								onClick={() => setEditItem(prev => ({ ...prev, inputMode: 'attachment' }))}
								className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
									editItem.inputMode === 'attachment'
										? 'bg-white text-cyan-700 shadow-sm'
										: 'text-gray-500 hover:text-gray-700'
								}`}
							>
								<Paperclip className="size-3" />
								<span>Attachment</span>
							</button>
						</div>

						{editItem.inputMode === 'link' ? (
							<input
								type="text"
								value={editItem.url}
								onChange={e => setEditItem(prev => ({ ...prev, url: e.target.value }))}
								placeholder="https://..."
								className="w-full text-xs rounded-lg border border-gray-200 px-2.5 py-1.5 focus:outline-none focus:border-cyan-500 bg-white"
							/>
						) : (
							<div>
								<input
									ref={editFileInputRef}
									type="file"
									accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.doc,.docx,.ppt,.pptx,.txt"
									onChange={handleFileSelect}
									className="hidden"
								/>
								{editItem.attachmentData ? (
									<div className="flex items-center gap-2 bg-gray-50 border border-cyan-200 rounded-lg px-3 py-2">
										<Paperclip className="size-3.5 text-cyan-600 shrink-0" />
										<span className="text-xs text-gray-700 truncate flex-1 font-medium">{editItem.attachmentName}</span>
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
										onClick={() => editFileInputRef.current?.click()}
										className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-gray-200 hover:border-cyan-300 rounded-lg text-xs text-gray-500 hover:text-cyan-600 transition-colors cursor-pointer bg-white"
									>
										<Upload className="size-3.5" />
										<span>Choose File</span>
									</button>
								)}
							</div>
						)}
					</div>
				</div>
			</div>
		);
	}

	// Determine if this item has an attachment
	const hasAttachment = item.attachmentData && item.attachmentName;
	const hasLink = item.url && item.url.trim() !== '' && item.url !== '#';
	const ext = getFileExtension(item.attachmentName);

	return (
		<div className="group bg-white border border-gray-100 rounded-2xl p-4 shadow-2xs hover:shadow-md hover:border-cyan-200/50 transition-all duration-300 transform hover:-translate-y-0.5 relative">
			
			{/* Edit/Delete overlay buttons (only visible on hover for owner) */}
			{isOwner && (
				<div className="absolute top-3 right-3 flex gap-1 bg-white/80 backdrop-blur-xs p-1 rounded-lg border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
					<button
						onClick={() => setIsEditing(true)}
						className="p-1 rounded-md text-gray-500 hover:text-cyan-600 hover:bg-cyan-50 cursor-pointer"
						title="Edit Inline"
					>
						<Edit2 className="size-3.5" />
					</button>
					<button
						onClick={() => onDelete(index)}
						className="p-1 rounded-md text-gray-500 hover:text-red-500 hover:bg-red-50 cursor-pointer"
						title="Delete Feature"
					>
						<Trash2 className="size-3.5" />
					</button>
				</div>
			)}

			<div className="flex items-start gap-3">
				<div className="p-2.5 rounded-xl bg-linear-to-br from-cyan-500/10 to-blue-500/10 text-cyan-600 shrink-0">
					<Icon className="size-4" />
				</div>
				<div className="min-w-0 flex-1">
					<span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-600 bg-cyan-50 px-2 py-0.5 rounded-sm">
						{item.type}
					</span>
					<h3 className="text-xs font-bold text-gray-950 mt-2 truncate">
						{item.title}
					</h3>
					<p className="text-[11px] text-gray-500 mt-1 leading-relaxed line-clamp-2">
						{item.description}
					</p>

					{/* Attachment preview (image thumbnail) */}
					{hasAttachment && isImage(item.attachmentData) && (
						<div className="mt-3 rounded-lg overflow-hidden border border-gray-100">
							<img
								src={item.attachmentData}
								alt={item.attachmentName}
								className="w-full h-24 object-cover"
							/>
						</div>
					)}

					{/* Action buttons */}
					<div className="flex items-center gap-2 mt-3 flex-wrap">
						{/* Link button */}
						{hasLink && (
							<a
								href={item.url}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 hover:text-cyan-700 hover:underline"
							>
								<span>{item.linkText || 'View Details'}</span>
								<ExternalLink className="size-3" />
							</a>
						)}

						{/* Attachment download button */}
						{hasAttachment && (
							<button
								onClick={() => handleDownload(item.attachmentData, item.attachmentName)}
								className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
							>
								<Download className="size-3" />
								<span className="truncate max-w-[120px]">{item.attachmentName}</span>
							</button>
						)}

						{/* No link or attachment fallback */}
						{!hasLink && !hasAttachment && item.url && (
							<a
								href={item.url}
								target="_blank"
								rel="noopener noreferrer"
								onClick={(e) => {
									if (item.url === '#') e.preventDefault();
								}}
								className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 hover:text-cyan-700 hover:underline"
							>
								<span>{item.linkText || 'View Details'}</span>
								<ExternalLink className="size-3" />
							</a>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}

import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import api from '../../services/api';

export default function EditModal({ isOpen, onClose, mode = 'about', profile, onSave, addToast }) {
	const [aboutText, setAboutText] = useState('');
	const [basicForm, setBasicForm] = useState({
		name: '',
		bio: '',
		designation: '',
		avatar: '',
		coverImage: ''
	});
	const [isSaving, setIsSaving] = useState(false);

	// Image Cropper States
	const [imageSrc, setImageSrc] = useState(null);
	const [cropTarget, setCropTarget] = useState(null); // 'avatar' | 'cover'
	const [zoom, setZoom] = useState(1);
	const [offset, setOffset] = useState({ x: 0, y: 0 });
	const [isDragging, setIsDragging] = useState(false);
	const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

	const handleFileChange = (e) => {
		const file = e.target.files?.[0];
		if (file) {
			const reader = new FileReader();
			reader.onload = () => {
				setImageSrc(reader.result);
				setCropTarget('avatar');
				setZoom(1);
				setOffset({ x: 0, y: 0 });
			};
			reader.readAsDataURL(file);
		}
	};

	const handleMouseDown = (e) => {
		e.preventDefault();
		setIsDragging(true);
		setDragStart({
			x: e.clientX - offset.x,
			y: e.clientY - offset.y
		});
	};

	const handleMouseMove = (e) => {
		if (!isDragging) return;
		setOffset({
			x: e.clientX - dragStart.x,
			y: e.clientY - dragStart.y
		});
	};

	const handleMouseUp = () => {
		setIsDragging(false);
	};

	const handleTouchStart = (e) => {
		if (e.touches.length === 1) {
			setIsDragging(true);
			setDragStart({
				x: e.touches[0].clientX - offset.x,
				y: e.touches[0].clientY - offset.y
			});
		}
	};

	const handleTouchMove = (e) => {
		if (!isDragging || e.touches.length !== 1) return;
		setOffset({
			x: e.touches[0].clientX - dragStart.x,
			y: e.touches[0].clientY - dragStart.y
		});
	};

	const handleApplyCrop = () => {
		const canvas = document.createElement('canvas');
		const isAvatar = cropTarget === 'avatar';

		if (isAvatar) {
			canvas.width = 300;
			canvas.height = 300;
		} else {
			canvas.width = 900;
			canvas.height = 300;
		}
		const ctx = canvas.getContext('2d');

		const img = new Image();
		img.onload = () => {
			if (isAvatar) {
				ctx.clearRect(0, 0, 300, 300);

				const containerSize = 192; // corresponds to w-48
				const canvasSize = 300;
				const scaleRatio = canvasSize / containerSize;

				const imgRatio = img.width / img.height;
				let renderW, renderH;
				if (imgRatio > 1) {
					renderH = containerSize;
					renderW = containerSize * imgRatio;
				} else {
					renderW = containerSize;
					renderH = containerSize / imgRatio;
				}

				const finalW = renderW * zoom * scaleRatio;
				const finalH = renderH * zoom * scaleRatio;

				const centerX = canvasSize / 2;
				const centerY = canvasSize / 2;

				const canvasOffsetX = offset.x * scaleRatio;
				const canvasOffsetY = offset.y * scaleRatio;

				ctx.drawImage(
					img,
					centerX + canvasOffsetX - finalW / 2,
					centerY + canvasOffsetY - finalH / 2,
					finalW,
					finalH
				);

				const croppedDataUrl = canvas.toDataURL('image/jpeg');
				setBasicForm(prev => ({ ...prev, avatar: croppedDataUrl }));
				setImageSrc(null);
				setCropTarget(null);
				addToast?.('Avatar cropped and applied!', 'success');
			} else {
				ctx.clearRect(0, 0, 900, 300);

				const containerWidth = 384;
				const containerHeight = 128;
				const scaleRatio = 900 / containerWidth;

				const imgRatio = img.width / img.height;
				let renderW, renderH;
				if (imgRatio > (containerWidth / containerHeight)) {
					renderH = containerHeight;
					renderW = containerHeight * imgRatio;
				} else {
					renderW = containerWidth;
					renderH = containerWidth / imgRatio;
				}

				const finalW = renderW * zoom * scaleRatio;
				const finalH = renderH * zoom * scaleRatio;

				const centerX = 900 / 2;
				const centerY = 300 / 2;

				const canvasOffsetX = offset.x * scaleRatio;
				const canvasOffsetY = offset.y * scaleRatio;

				ctx.drawImage(
					img,
					centerX + canvasOffsetX - finalW / 2,
					centerY + canvasOffsetY - finalH / 2,
					finalW,
					finalH
				);

				const croppedDataUrl = canvas.toDataURL('image/jpeg');
				setBasicForm(prev => ({ ...prev, coverImage: croppedDataUrl }));
				setImageSrc(null);
				setCropTarget(null);
				addToast?.('Cover image cropped and applied!', 'success');
			}
		};
		img.src = imageSrc;
	};

	const handleCoverFileChange = (e) => {
		const file = e.target.files?.[0];
		if (file) {
			const reader = new FileReader();
			reader.onload = () => {
				setImageSrc(reader.result);
				setCropTarget('cover');
				setZoom(1);
				setOffset({ x: 0, y: 0 });
			};
			reader.readAsDataURL(file);
		}
	};

	useEffect(() => {
		if (isOpen && profile) {
			if (mode === 'about') {
				setAboutText(profile.about || '');
			} else {
				setBasicForm({
					name: profile.name || '',
					bio: profile.bio || '',
					designation: profile.designation || '',
					avatar: profile.avatar || '',
					coverImage: profile.coverImage || ''
				});
			}
		}
	}, [isOpen, mode, profile]);

	if (!isOpen || !profile) return null;

	const isAboutMode = mode === 'about';
	const hasChanges = isAboutMode
		? aboutText.trim() !== (profile.about || '').trim()
		: basicForm.name.trim() !== (profile.name || '').trim() ||
		  basicForm.bio.trim() !== (profile.bio || '').trim() ||
		  basicForm.designation.trim() !== (profile.designation || '').trim() ||
		  basicForm.avatar.trim() !== (profile.avatar || '').trim() ||
		  basicForm.coverImage.trim() !== (profile.coverImage || '').trim();

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!hasChanges) return;

		setIsSaving(true);
		try {
			let res;
			if (isAboutMode) {
				res = await api.patch('/api/profile/update', {
					section: 'about',
					data: { about: aboutText.trim() }
				});
			} else {
				// Update basic details using /api/profile/:id endpoint
				const payload = {
					...basicForm,
					profileImage: basicForm.avatar
				};
				res = await api.patch(`/api/profile/${profile.id}`, payload);
			}

			if (res.data) {
				onSave(res.data);
				addToast?.('Profile updated successfully', 'success');
				onClose();
			}
		} catch (err) {
			console.error('Error saving profile changes:', err);
			addToast?.('Failed to save profile changes', 'error');
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-in fade-in duration-200">
			<div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
				
				{/* Header */}
				<div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
					<h3 className="text-base font-bold text-gray-900">
						{isAboutMode ? 'Edit About Me' : 'Edit Profile Header'}
					</h3>
					<button
						onClick={onClose}
						className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
					>
						<X className="size-5" />
					</button>
				</div>

				{/* Body Form */}
				<form onSubmit={handleSubmit} className="p-6 space-y-4">
					{isAboutMode ? (
						<div>
							<label className="block text-xs font-bold text-gray-700 mb-2">About Me Description</label>
							<textarea
								rows={6}
								value={aboutText}
								onChange={(e) => setAboutText(e.target.value)}
								placeholder="Introduce yourself to the network..."
								className="w-full text-sm rounded-xl border border-gray-200 px-3.5 py-2.5 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 bg-white placeholder:text-gray-400 transition-all"
							/>
						</div>
					) : (
						<div className="space-y-3">
							<div>
								<label className="block text-xs font-bold text-gray-700 mb-1">Full Name</label>
								<input
									type="text"
									required
									value={basicForm.name}
									onChange={e => setBasicForm(prev => ({ ...prev, name: e.target.value }))}
									className="w-full text-sm rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 bg-white"
								/>
							</div>

							<div>
								<label className="block text-xs font-bold text-gray-700 mb-1">Designation / Headline</label>
								<input
									type="text"
									required
									value={basicForm.designation}
									onChange={e => setBasicForm(prev => ({ ...prev, designation: e.target.value }))}
									placeholder="e.g. Software Engineer | SKFGI Alumni"
									className="w-full text-sm rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 bg-white"
								/>
							</div>

							<div>
								<label className="block text-xs font-bold text-gray-700 mb-1">Bio</label>
								<textarea
									rows={2}
									value={basicForm.bio}
									onChange={e => setBasicForm(prev => ({ ...prev, bio: e.target.value }))}
									placeholder="Brief bio about yourself..."
									className="w-full text-sm rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 bg-white"
								/>
							</div>

							<div className="border border-dashed border-cyan-200/60 p-4 rounded-2xl bg-cyan-50/10 space-y-3">
								<label className="block text-xs font-bold text-gray-700">Upload & Resize Profile Photo</label>
								
								<div className="flex items-center gap-3">
									<input
										type="file"
										accept="image/*"
										onChange={handleFileChange}
										className="hidden"
										id="avatar-upload-file"
									/>
									<label
										htmlFor="avatar-upload-file"
										className="px-4 py-2 border border-cyan-200 bg-white hover:bg-cyan-50 text-cyan-700 text-xs font-semibold rounded-xl cursor-pointer transition-colors shadow-2xs"
									>
										Choose Profile Image
									</label>
									{basicForm.avatar && (
										<img
											src={basicForm.avatar}
											alt="Avatar Preview"
											className="size-12 rounded-full object-cover border border-cyan-200"
										/>
									)}
								</div>

								{/* Interactive Cropper Panel */}
								{imageSrc && cropTarget === 'avatar' && (
									<div className="space-y-3 p-3 bg-gray-50 border border-gray-200 rounded-xl relative">
										<p className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-600">
											Crop & Resize Avatar (Drag to position, slider to scale)
										</p>
										
										{/* Crop Window container */}
										<div
											onMouseDown={handleMouseDown}
											onMouseMove={handleMouseMove}
											onMouseUp={handleMouseUp}
											onMouseLeave={handleMouseUp}
											onTouchStart={handleTouchStart}
											onTouchMove={handleTouchMove}
											onTouchEnd={handleMouseUp}
											className="w-48 h-48 rounded-full overflow-hidden relative border-2 border-cyan-500 mx-auto cursor-grab active:cursor-grabbing bg-gray-200 select-none touch-none"
										>
											<img
												src={imageSrc}
												alt="Crop Source"
												draggable={false}
												style={{
													position: 'absolute',
													transform: `scale(${zoom}) translate(${offset.x}px, ${offset.y}px)`,
													transformOrigin: 'center center',
													maxWidth: '100%',
													maxHeight: '100%',
													top: '0',
													left: '0',
													right: '0',
													bottom: '0',
													margin: 'auto',
													pointerEvents: 'none'
												}}
											/>
										</div>

										{/* Zoom Slider Controls */}
										<div className="flex items-center gap-3 px-3">
											<span className="text-xs text-gray-500 font-semibold select-none">Zoom:</span>
											<input
												type="range"
												min="0.5"
												max="4"
												step="0.05"
												value={zoom}
												onChange={e => setZoom(parseFloat(e.target.value))}
												className="flex-1 accent-cyan-600 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
											/>
											<span className="text-xs text-gray-650 font-bold select-none">{zoom.toFixed(2)}x</span>
										</div>

										<div className="flex justify-end gap-2 pt-1 border-t border-gray-150">
											<button
												type="button"
												onClick={() => { setImageSrc(null); setCropTarget(null); }}
												className="px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-semibold rounded-lg"
											>
												Cancel
											</button>
											<button
												type="button"
												onClick={handleApplyCrop}
												className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold rounded-lg"
											>
												Apply Crop
											</button>
										</div>
									</div>
								)}
							</div>

							<div className="border border-dashed border-cyan-200/60 p-4 rounded-2xl bg-cyan-50/10 space-y-3">
								<label className="block text-xs font-bold text-gray-700">Upload & Resize Cover Image</label>
								
								<div className="flex items-center gap-3">
									<input
										type="file"
										accept="image/*"
										onChange={handleCoverFileChange}
										className="hidden"
										id="cover-upload-file"
									/>
									<label
										htmlFor="cover-upload-file"
										className="px-4 py-2 border border-cyan-200 bg-white hover:bg-cyan-50 text-cyan-700 text-xs font-semibold rounded-xl cursor-pointer transition-colors shadow-2xs"
									>
										Choose Cover Image
									</label>
									{basicForm.coverImage && (
										<img
											src={basicForm.coverImage}
											alt="Cover Preview"
											className="h-10 w-24 object-cover rounded-md border border-cyan-200"
										/>
									)}
								</div>

								{/* Interactive Cropper Panel for Cover */}
								{imageSrc && cropTarget === 'cover' && (
									<div className="space-y-3 p-3 bg-gray-50 border border-gray-200 rounded-xl relative">
										<p className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-600">
											Crop & Resize Cover (Drag to position, slider to scale)
										</p>
										
										{/* Crop Window container */}
										<div
											onMouseDown={handleMouseDown}
											onMouseMove={handleMouseMove}
											onMouseUp={handleMouseUp}
											onMouseLeave={handleMouseUp}
											onTouchStart={handleTouchStart}
											onTouchMove={handleTouchMove}
											onTouchEnd={handleMouseUp}
											className="w-full h-32 overflow-hidden relative border-2 border-cyan-500 mx-auto cursor-grab active:cursor-grabbing bg-gray-200 select-none touch-none rounded-xl"
										>
											<img
												src={imageSrc}
												alt="Crop Source"
												draggable={false}
												style={{
													position: 'absolute',
													transform: `scale(${zoom}) translate(${offset.x}px, ${offset.y}px)`,
													transformOrigin: 'center center',
													maxWidth: '100%',
													maxHeight: '100%',
													top: '0',
													left: '0',
													right: '0',
													bottom: '0',
													margin: 'auto',
													pointerEvents: 'none'
												}}
											/>
										</div>

										{/* Zoom Slider Controls */}
										<div className="flex items-center gap-3 px-3">
											<span className="text-xs text-gray-500 font-semibold select-none">Zoom:</span>
											<input
												type="range"
												min="0.5"
												max="4"
												step="0.05"
												value={zoom}
												onChange={e => setZoom(parseFloat(e.target.value))}
												className="flex-1 accent-cyan-600 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
											/>
											<span className="text-xs text-gray-650 font-bold select-none">{zoom.toFixed(2)}x</span>
										</div>

										<div className="flex justify-end gap-2 pt-1 border-t border-gray-150">
											<button
												type="button"
												onClick={() => { setImageSrc(null); setCropTarget(null); }}
												className="px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-semibold rounded-lg"
											>
												Cancel
											</button>
											<button
												type="button"
												onClick={handleApplyCrop}
												className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold rounded-lg"
											>
												Apply Crop
											</button>
										</div>
									</div>
								)}
							</div>
						</div>
					)}

					{/* Actions Footer */}
					<div className="flex justify-end gap-3 pt-2">
						<button
							type="button"
							onClick={onClose}
							className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-xl cursor-pointer transition-colors"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={!hasChanges || isSaving}
							className={`inline-flex items-center gap-2 px-5 py-2 text-white text-sm font-semibold rounded-xl shadow-xs transition-all duration-200 ${
								hasChanges && !isSaving
									? 'bg-linear-to-r from-cyan-500 to-blue-600 hover:shadow-md hover:brightness-105 cursor-pointer active:scale-95'
									: 'bg-gray-300 cursor-not-allowed text-gray-500'
							}`}
						>
							<Save className="size-4" />
							<span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
						</button>
					</div>
				</form>

			</div>
		</div>
	);
}

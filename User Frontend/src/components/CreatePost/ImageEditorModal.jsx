import { useState, useEffect, useRef } from 'react';
import { X, RotateCw, Check, Crop, Sliders } from 'lucide-react';

export default function ImageEditorModal({ isOpen, onClose, image, onSave }) {
	const [cropRatio, setCropRatio] = useState('original'); // 'original' | 'free' | '1:1' | '4:3' | '16:9'
	const [cropPercent, setCropPercent] = useState({ x: 0, y: 0, width: 100, height: 100 });
	const [activeTab, setActiveTab] = useState('crop'); // 'crop' | 'adjust'
	const [brightness, setBrightness] = useState(100);
	const [contrast, setContrast] = useState(100);
	const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
	const [filter, setFilter] = useState('none'); // none, grayscale, sepia, invert, warm, cool
	
	const [isDragging, setIsDragging] = useState(false);
	const [dragStart, setDragStart] = useState(null);
	const [naturalDimensions, setNaturalDimensions] = useState(null);

	const containerRef = useRef(null);

	useEffect(() => {
		if (isOpen && image) {
			const settings = image.editorSettings || {
				cropRatio: 'original',
				cropPercent: { x: 0, y: 0, width: 100, height: 100 },
				brightness: 100,
				contrast: 100,
				rotation: 0,
				filter: 'none',
			};
			setCropRatio(settings.cropRatio || 'original');
			setCropPercent(settings.cropPercent || { x: 0, y: 0, width: 100, height: 100 });
			setBrightness(settings.brightness || 100);
			setContrast(settings.contrast || 100);
			setRotation(settings.rotation || 0);
			setFilter(settings.filter || 'none');
			setActiveTab('crop');
		}
	}, [isOpen, image]);

	// Global dragging event listeners
	useEffect(() => {
		const handleMouseMoveGlobal = (e) => {
			if (!isDragging || !dragStart) return;
			updateCropBox(e.clientX, e.clientY);
		};

		const handleTouchMoveGlobal = (e) => {
			if (!isDragging || !dragStart || e.touches.length !== 1) return;
			updateCropBox(e.touches[0].clientX, e.touches[0].clientY);
		};

		const handleMouseUpGlobal = () => {
			setIsDragging(false);
			setDragStart(null);
		};

		if (isDragging) {
			window.addEventListener('mousemove', handleMouseMoveGlobal);
			window.addEventListener('mouseup', handleMouseUpGlobal);
			window.addEventListener('touchmove', handleTouchMoveGlobal);
			window.addEventListener('touchend', handleMouseUpGlobal);
		}

		return () => {
			window.removeEventListener('mousemove', handleMouseMoveGlobal);
			window.removeEventListener('mouseup', handleMouseUpGlobal);
			window.removeEventListener('touchmove', handleTouchMoveGlobal);
			window.removeEventListener('touchend', handleMouseUpGlobal);
		};
	}, [isDragging, dragStart, cropPercent, cropRatio]);

	if (!isOpen || !image) return null;

	const handleImageLoad = (e) => {
		const { naturalWidth, naturalHeight } = e.target;
		setNaturalDimensions({ width: naturalWidth, height: naturalHeight });
	};

	// Determine container dimension matching image aspect ratio
	let imageSize = { width: 280, height: 210 };
	if (naturalDimensions) {
		const isRotated90or270 = rotation === 90 || rotation === 270;
		const naturalW = isRotated90or270 ? naturalDimensions.height : naturalDimensions.width;
		const naturalH = isRotated90or270 ? naturalDimensions.width : naturalDimensions.height;

		const containerMax = 280;
		const ratio = naturalW / naturalH;
		let w = containerMax;
		let h = containerMax;
		if (ratio > 1) {
			h = containerMax / ratio;
		} else {
			w = containerMax * ratio;
		}
		imageSize = { width: w, height: h };
	}

	const resetCropBoxForRatio = (ratio, customImageSize = imageSize) => {
		if (ratio === 'original') {
			setCropPercent({ x: 0, y: 0, width: 100, height: 100 });
			return;
		}

		let R = null;
		if (ratio === '1:1') R = 1;
		else if (ratio === '4:3') R = 4 / 3;
		else if (ratio === '16:9') R = 16 / 9;
		else if (ratio === 'free') {
			setCropPercent({ x: 10, y: 10, width: 80, height: 80 });
			return;
		}

		const containerRatio = customImageSize.width / customImageSize.height;
		let wPercent = 80;
		let hPercent = 80;
		const k = R / containerRatio;

		if (k > 1) {
			wPercent = 80;
			hPercent = wPercent / k;
		} else {
			hPercent = 80;
			wPercent = hPercent * k;
		}

		if (wPercent > 100) {
			wPercent = 100;
			hPercent = wPercent / k;
		}
		if (hPercent > 100) {
			hPercent = 100;
			wPercent = hPercent * k;
		}

		setCropPercent({
			x: (100 - wPercent) / 2,
			y: (100 - hPercent) / 2,
			width: wPercent,
			height: hPercent
		});
	};

	const handleRotate = () => {
		const nextRotation = (rotation + 90) % 360;
		setRotation(nextRotation);

		if (naturalDimensions) {
			const isRotated90or270 = nextRotation === 90 || nextRotation === 270;
			const naturalW = isRotated90or270 ? naturalDimensions.height : naturalDimensions.width;
			const naturalH = isRotated90or270 ? naturalDimensions.width : naturalDimensions.height;

			const containerMax = 280;
			const ratio = naturalW / naturalH;
			let w = containerMax;
			let h = containerMax;
			if (ratio > 1) {
				h = containerMax / ratio;
			} else {
				w = containerMax * ratio;
			}
			resetCropBoxForRatio(cropRatio, { width: w, height: h });
		}
	};

	const getFilterString = () => {
		let filterStr = `brightness(${brightness}%) contrast(${contrast}%)`;
		if (filter === 'grayscale') filterStr += ' grayscale(100%)';
		else if (filter === 'sepia') filterStr += ' sepia(100%)';
		else if (filter === 'invert') filterStr += ' invert(100%)';
		else if (filter === 'warm') filterStr += ' sepia(30%) saturate(140%) hue-rotate(-10deg)';
		else if (filter === 'cool') filterStr += ' saturate(120%) hue-rotate(10deg)';
		return filterStr;
	};

	// Start dragging
	const handleHandleMouseDown = (e, part) => {
		e.stopPropagation();
		e.preventDefault();
		if (!containerRef.current) return;
		const rect = containerRef.current.getBoundingClientRect();
		const startXPercent = ((e.clientX - rect.left) / rect.width) * 100;
		const startYPercent = ((e.clientY - rect.top) / rect.height) * 100;

		setIsDragging(true);
		setDragStart({
			part,
			initialCrop: { ...cropPercent },
			startXPercent,
			startYPercent
		});
	};

	const handleHandleTouchStart = (e, part) => {
		e.stopPropagation();
		if (e.touches.length !== 1 || !containerRef.current) return;
		const rect = containerRef.current.getBoundingClientRect();
		const startXPercent = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
		const startYPercent = ((e.touches[0].clientY - rect.top) / rect.height) * 100;

		setIsDragging(true);
		setDragStart({
			part,
			initialCrop: { ...cropPercent },
			startXPercent,
			startYPercent
		});
	};

	// Update crop box coordinates during drag
	const updateCropBox = (clientX, clientY) => {
		if (!containerRef.current || !dragStart) return;
		const rect = containerRef.current.getBoundingClientRect();
		const xPercent = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
		const yPercent = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));

		const { part, initialCrop, startXPercent, startYPercent } = dragStart;

		let newCrop = { ...initialCrop };
		const minSize = 10;

		const currentRight = initialCrop.x + initialCrop.width;
		const currentBottom = initialCrop.y + initialCrop.height;

		if (part === 'MOVE') {
			const dx = xPercent - startXPercent;
			const dy = yPercent - startYPercent;
			let newX = initialCrop.x + dx;
			let newY = initialCrop.y + dy;
			newX = Math.max(0, Math.min(100 - initialCrop.width, newX));
			newY = Math.max(0, Math.min(100 - initialCrop.height, newY));
			newCrop = { ...initialCrop, x: newX, y: newY };
		} else {
			let R = null;
			if (cropRatio === '1:1') R = 1;
			else if (cropRatio === '4:3') R = 4 / 3;
			else if (cropRatio === '16:9') R = 16 / 9;

			if (R !== null) {
				const k = R * (imageSize.height / imageSize.width);
				
				if (part === 'BR') {
					let newWidth = xPercent - initialCrop.x;
					let newHeight = newWidth / k;

					if (initialCrop.y + newHeight > 100) {
						newHeight = 100 - initialCrop.y;
						newWidth = newHeight * k;
					}
					if (initialCrop.x + newWidth > 100) {
						newWidth = 100 - initialCrop.x;
						newHeight = newWidth / k;
					}

					if (newWidth >= minSize && newHeight >= minSize) {
						newCrop.width = newWidth;
						newCrop.height = newHeight;
					}
				}
				else if (part === 'BL') {
					let newWidth = currentRight - xPercent;
					let newHeight = newWidth / k;

					if (initialCrop.y + newHeight > 100) {
						newHeight = 100 - initialCrop.y;
						newWidth = newHeight * k;
					}
					if (currentRight - newWidth < 0) {
						newWidth = currentRight;
						newHeight = newWidth / k;
					}

					if (newWidth >= minSize && newHeight >= minSize) {
						newCrop.x = currentRight - newWidth;
						newCrop.width = newWidth;
						newCrop.height = newHeight;
					}
				}
				else if (part === 'TR') {
					let newWidth = xPercent - initialCrop.x;
					let newHeight = newWidth / k;

					if (currentBottom - newHeight < 0) {
						newHeight = currentBottom;
						newWidth = newHeight * k;
					}
					if (initialCrop.x + newWidth > 100) {
						newWidth = 100 - initialCrop.x;
						newHeight = newWidth / k;
					}

					if (newWidth >= minSize && newHeight >= minSize) {
						newCrop.y = currentBottom - newHeight;
						newCrop.width = newWidth;
						newCrop.height = newHeight;
					}
				}
				else if (part === 'TL') {
					let newWidth = currentRight - xPercent;
					let newHeight = newWidth / k;

					if (currentBottom - newHeight < 0) {
						newHeight = currentBottom;
						newWidth = newHeight * k;
					}
					if (currentRight - newWidth < 0) {
						newWidth = currentRight;
						newHeight = newWidth / k;
					}

					if (newWidth >= minSize && newHeight >= minSize) {
						newCrop.x = currentRight - newWidth;
						newCrop.y = currentBottom - newHeight;
						newCrop.width = newWidth;
						newCrop.height = newHeight;
					}
				}
			} else {
				// Free crop resize
				if (part.includes('L')) {
					let newX = xPercent;
					if (newX > currentRight - minSize) newX = currentRight - minSize;
					newCrop.x = newX;
					newCrop.width = currentRight - newX;
				}
				if (part.includes('R')) {
					let newRight = xPercent;
					if (newRight < initialCrop.x + minSize) newRight = initialCrop.x + minSize;
					newCrop.width = newRight - initialCrop.x;
				}
				if (part.includes('T')) {
					let newY = yPercent;
					if (newY > currentBottom - minSize) newY = currentBottom - minSize;
					newCrop.y = newY;
					newCrop.height = currentBottom - newY;
				}
				if (part.includes('B')) {
					let newBottom = yPercent;
					if (newBottom < initialCrop.y + minSize) newBottom = initialCrop.y + minSize;
					newCrop.height = newBottom - initialCrop.y;
				}
			}
		}

		setCropPercent(newCrop);
	};

	const handleApply = () => {
		const img = new Image();
		img.onload = () => {
			const rotatedCanvas = document.createElement('canvas');
			const rotatedCtx = rotatedCanvas.getContext('2d');

			let rotatedWidth = img.width;
			let rotatedHeight = img.height;
			if (rotation === 90 || rotation === 270) {
				rotatedWidth = img.height;
				rotatedHeight = img.width;
			}

			rotatedCanvas.width = rotatedWidth;
			rotatedCanvas.height = rotatedHeight;

			// Apply filters to context
			let filterStr = `brightness(${brightness}%) contrast(${contrast}%)`;
			if (filter === 'grayscale') filterStr += ' grayscale(100%)';
			else if (filter === 'sepia') filterStr += ' sepia(100%)';
			else if (filter === 'invert') filterStr += ' invert(100%)';
			else if (filter === 'warm') filterStr += ' sepia(30%) saturate(140%) hue-rotate(-10deg)';
			else if (filter === 'cool') filterStr += ' saturate(120%) hue-rotate(10deg)';

			rotatedCtx.filter = filterStr;
			rotatedCtx.clearRect(0, 0, rotatedWidth, rotatedHeight);

			// Draw full rotated image centered on rotatedCanvas
			rotatedCtx.translate(rotatedWidth / 2, rotatedHeight / 2);
			if (rotation !== 0) {
				rotatedCtx.rotate((rotation * Math.PI) / 180);
			}
			rotatedCtx.drawImage(img, -img.width / 2, -img.height / 2, img.width, img.height);

			// Crop coordinates in pixels relative to rotatedCanvas
			const cropX = (cropPercent.x / 100) * rotatedWidth;
			const cropY = (cropPercent.y / 100) * rotatedHeight;
			const cropW = (cropPercent.width / 100) * rotatedWidth;
			const cropH = (cropPercent.height / 100) * rotatedHeight;

			const finalCanvas = document.createElement('canvas');
			const finalCtx = finalCanvas.getContext('2d');

			finalCanvas.width = cropW;
			finalCanvas.height = cropH;
			finalCtx.clearRect(0, 0, cropW, cropH);

			// Copy region from rotatedCanvas to finalCanvas
			finalCtx.drawImage(rotatedCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

			finalCanvas.toBlob((blob) => {
				if (blob) {
					const newFile = new File([blob], image.originalFile.name, { type: image.originalFile.type || 'image/jpeg' });
					const newPreview = URL.createObjectURL(newFile);
					onSave(newFile, newPreview, {
						cropRatio,
						cropPercent,
						brightness,
						contrast,
						rotation,
						filter
					});
					onClose();
				}
			}, image.originalFile.type || 'image/jpeg', 0.9);
		};
		img.src = image.originalPreview || image.preview;
	};

	const filterOptions = [
		{ name: 'Normal', value: 'none' },
		{ name: 'Grayscale', value: 'grayscale' },
		{ name: 'Sepia', value: 'sepia' },
		{ name: 'Invert', value: 'invert' },
		{ name: 'Warm', value: 'warm' },
		{ name: 'Cool', value: 'cool' }
	];

	const isRotated90or270 = rotation === 90 || rotation === 270;
	const imgStyle = {
		filter: getFilterString(),
		transform: `rotate(${rotation}deg)`,
		transformOrigin: 'center center',
		objectFit: 'contain',
		width: isRotated90or270 ? `${imageSize.height}px` : '100%',
		height: isRotated90or270 ? `${imageSize.width}px` : '100%',
	};

	return (
		<div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200">
			<div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
				
				{/* Header */}
				<div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
					<h3 className="text-base font-bold text-gray-900">
						Edit Image
					</h3>
					<button
						onClick={onClose}
						className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
					>
						<X className="size-5" />
					</button>
				</div>

				{/* Body */}
				<div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
					{/* Left: Viewport Box (Dynamic crop area) */}
					<div className="relative flex flex-col items-center select-none">
						<span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-600 mb-2">
							{cropRatio === 'original' ? 'Preview (No Cropping)' : 'Crop Viewport (Drag handles or corners)'}
						</span>
						<div
							ref={containerRef}
							style={{ 
								width: `${imageSize.width}px`, 
								height: `${imageSize.height}px`,
							}}
							className="relative overflow-hidden border-2 border-cyan-500 rounded-2xl bg-slate-900 shadow-inner flex items-center justify-center transition-all duration-300"
						>
							<img
								src={image.originalPreview || image.preview}
								alt="Edit Preview"
								onLoad={handleImageLoad}
								draggable={false}
								style={imgStyle}
								className="pointer-events-none"
							/>

							{/* Crop Box Overlay */}
							{cropRatio !== 'original' && (
								<div
									style={{
										left: `${cropPercent.x}%`,
										top: `${cropPercent.y}%`,
										width: `${cropPercent.width}%`,
										height: `${cropPercent.height}%`,
									}}
									className="absolute border border-cyan-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.65)] pointer-events-none transition-none animate-in fade-in duration-200"
								>
									{/* Grid lines inside the crop box */}
									<div className="absolute inset-0 grid grid-cols-3 grid-rows-3 border border-white/20">
										<div className="border-r border-b border-white/20" />
										<div className="border-r border-b border-white/20" />
										<div className="border-b border-white/20" />
										<div className="border-r border-b border-white/20" />
										<div className="border-r border-b border-white/20" />
										<div className="border-b border-white/20" />
										<div className="border-r border-white/20" />
										<div className="border-r border-white/20" />
										<div />
									</div>

									{/* Center drag handle */}
									<div 
										className="absolute inset-2 cursor-move pointer-events-auto" 
										onMouseDown={(e) => handleHandleMouseDown(e, 'MOVE')} 
										onTouchStart={(e) => handleHandleTouchStart(e, 'MOVE')} 
									/>

									{/* Corner Handles */}
									<div 
										className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-cyan-500 rounded-full cursor-nwse-resize pointer-events-auto hover:scale-125 transition-transform" 
										onMouseDown={(e) => handleHandleMouseDown(e, 'TL')} 
										onTouchStart={(e) => handleHandleTouchStart(e, 'TL')} 
									/>
									<div 
										className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-cyan-500 rounded-full cursor-nesw-resize pointer-events-auto hover:scale-125 transition-transform" 
										onMouseDown={(e) => handleHandleMouseDown(e, 'TR')} 
										onTouchStart={(e) => handleHandleTouchStart(e, 'TR')} 
									/>
									<div 
										className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-cyan-500 rounded-full cursor-nesw-resize pointer-events-auto hover:scale-125 transition-transform" 
										onMouseDown={(e) => handleHandleMouseDown(e, 'BL')} 
										onTouchStart={(e) => handleHandleTouchStart(e, 'BL')} 
									/>
									<div 
										className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-cyan-500 rounded-full cursor-nwse-resize pointer-events-auto hover:scale-125 transition-transform" 
										onMouseDown={(e) => handleHandleMouseDown(e, 'BR')} 
										onTouchStart={(e) => handleHandleTouchStart(e, 'BR')} 
									/>

									{/* Edge Handles (Only shown in free crop mode) */}
									{cropRatio === 'free' && (
										<>
											<div 
												className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-8 h-2 cursor-ns-resize pointer-events-auto bg-cyan-400/40 rounded-sm hover:bg-cyan-500 transition-colors animate-in zoom-in-50 duration-200" 
												onMouseDown={(e) => handleHandleMouseDown(e, 'T')} 
												onTouchStart={(e) => handleHandleTouchStart(e, 'T')} 
											/>
											<div 
												className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1 w-8 h-2 cursor-ns-resize pointer-events-auto bg-cyan-400/40 rounded-sm hover:bg-cyan-500 transition-colors animate-in zoom-in-50 duration-200" 
												onMouseDown={(e) => handleHandleMouseDown(e, 'B')} 
												onTouchStart={(e) => handleHandleTouchStart(e, 'B')} 
											/>
											<div 
												className="absolute top-1/2 -translate-y-1/2 -translate-x-1 left-0 w-2 h-8 cursor-ew-resize pointer-events-auto bg-cyan-400/40 rounded-sm hover:bg-cyan-500 transition-colors animate-in zoom-in-50 duration-200" 
												onMouseDown={(e) => handleHandleMouseDown(e, 'L')} 
												onTouchStart={(e) => handleHandleTouchStart(e, 'L')} 
											/>
											<div 
												className="absolute top-1/2 -translate-y-1/2 translate-x-1 right-0 w-2 h-8 cursor-ew-resize pointer-events-auto bg-cyan-400/40 rounded-sm hover:bg-cyan-500 transition-colors animate-in zoom-in-50 duration-200" 
												onMouseDown={(e) => handleHandleMouseDown(e, 'R')} 
												onTouchStart={(e) => handleHandleTouchStart(e, 'R')} 
											/>
										</>
									)}
								</div>
							)}
						</div>
					</div>

					{/* Right: Controls & Tabs */}
					<div className="space-y-4">
						{/* Tab Headers */}
						<div className="flex gap-2 p-1 bg-gray-100 rounded-2xl">
							<button
								type="button"
								onClick={() => setActiveTab('crop')}
								className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
									activeTab === 'crop'
										? 'bg-white text-cyan-700 shadow-xs'
										: 'text-gray-500 hover:text-gray-900'
								}`}
							>
								<Crop className="size-4" />
								<span>Crop & Scale</span>
							</button>
							<button
								type="button"
								onClick={() => setActiveTab('adjust')}
								className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
									activeTab === 'adjust'
										? 'bg-white text-cyan-700 shadow-xs'
										: 'text-gray-500 hover:text-gray-900'
								}`}
							>
								<Sliders className="size-4" />
								<span>Adjustments</span>
							</button>
						</div>

						{/* Crop Tab */}
						{activeTab === 'crop' && (
							<div className="space-y-4 py-2 animate-in fade-in duration-200">
								{/* Aspect Ratio Options */}
								<div className="space-y-2">
									<label className="block text-xs font-bold text-gray-700">Crop Aspect Ratio</label>
									<div className="grid grid-cols-2 gap-2">
										{[
											{ name: 'Original (No Crop)', value: 'original' },
											{ name: 'Free Crop', value: 'free' },
											{ name: 'Square (1:1)', value: '1:1' },
											{ name: 'Landscape (4:3)', value: '4:3' },
											{ name: 'Wide (16:9)', value: '16:9' },
										].map((ratio) => (
											<button
												key={ratio.value}
												type="button"
												onClick={() => {
													setCropRatio(ratio.value);
													resetCropBoxForRatio(ratio.value);
												}}
												className={`py-2 px-3 text-xs font-semibold rounded-xl cursor-pointer transition-all border ${
													cropRatio === ratio.value
														? 'bg-cyan-600 border-cyan-600 text-white shadow-sm'
														: 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
												}`}
											>
												{ratio.name}
											</button>
										))}
									</div>
								</div>

								{cropRatio !== 'original' && (
									<p className="text-[11px] text-gray-400 font-medium leading-normal border-t border-gray-100 pt-2 animate-in fade-in duration-200">
										{cropRatio === 'free' 
											? 'Free Crop mode: Drag any side or corner handle of the crop box to size it freely.' 
											: 'Aspect ratio locked: Drag the corners of the crop box to scale the crop area.'
										} Drag the center area to move the crop box.
									</p>
								)}

								{cropRatio === 'original' && (
									<p className="text-[11px] text-gray-400 font-medium leading-normal">
										No cropping is applied in Original mode. Use the Adjustments tab to rotate, apply filters, or change brightness/contrast.
									</p>
								)}
							</div>
						)}

						{/* Adjust Tab */}
						{activeTab === 'adjust' && (
							<div className="space-y-4 py-1 animate-in fade-in duration-200">
								{/* Brightness */}
								<div className="space-y-1.5">
									<div className="flex justify-between text-xs font-bold text-gray-700">
										<span>Brightness</span>
										<span>{brightness}%</span>
									</div>
									<input
										type="range"
										min="50"
										max="150"
										value={brightness}
										onChange={(e) => setBrightness(Number(e.target.value))}
										className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
									/>
								</div>

								{/* Contrast */}
								<div className="space-y-1.5">
									<div className="flex justify-between text-xs font-bold text-gray-700">
										<span>Contrast</span>
										<span>{contrast}%</span>
									</div>
									<input
										type="range"
										min="50"
										max="150"
										value={contrast}
										onChange={(e) => setContrast(Number(e.target.value))}
										className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
									/>
								</div>

								{/* Rotation */}
								<div className="space-y-2">
									<label className="block text-xs font-bold text-gray-700">Rotate</label>
									<button
										type="button"
										onClick={handleRotate}
										className="inline-flex items-center gap-2 px-4 py-2 border border-cyan-200 bg-white hover:bg-cyan-50 text-cyan-700 text-xs font-semibold rounded-xl cursor-pointer transition-colors shadow-2xs"
									>
										<RotateCw className="size-4" />
										<span>Rotate 90°</span>
									</button>
								</div>

								{/* Filters */}
								<div className="space-y-2">
									<label className="block text-xs font-bold text-gray-700">Filters</label>
									<div className="grid grid-cols-3 gap-2">
										{filterOptions.map((opt) => (
											<button
												key={opt.value}
												type="button"
												onClick={() => setFilter(opt.value)}
												className={`py-2 px-3 text-xs font-semibold rounded-xl cursor-pointer transition-all border ${
													filter === opt.value
														? 'bg-cyan-600 border-cyan-600 text-white shadow-sm'
														: 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
												}`}
											>
												{opt.name}
											</button>
										))}
									</div>
								</div>
							</div>
						)}
					</div>
				</div>

				{/* Footer */}
				<div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
					<button
						type="button"
						onClick={onClose}
						className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-xl cursor-pointer transition-colors"
					>
						Cancel
					</button>
					<button
						type="button"
						onClick={handleApply}
						className="inline-flex items-center gap-2 px-5 py-2 bg-linear-to-r from-cyan-500 to-blue-600 hover:shadow-md hover:brightness-105 text-white text-sm font-semibold rounded-xl cursor-pointer active:scale-95 transition-all"
					>
						<Check className="size-4" />
						<span>Apply Changes</span>
					</button>
				</div>

			</div>
		</div>
	);
}

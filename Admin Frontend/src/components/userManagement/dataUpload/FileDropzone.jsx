import { useState, useRef } from 'react';
import { Upload, FileText, X, AlertTriangle, FileCode, CheckCircle } from 'lucide-react';

export default function FileDropzone({ onFileSelected, selectedFile, onRemoveFile, onValidate, loading }) {
	const [isDragActive, setIsDragActive] = useState(false);
	const fileInputRef = useRef(null);

	const handleDrag = (e) => {
		e.preventDefault();
		e.stopPropagation();
		if (e.type === "dragenter" || e.type === "dragover") {
			setIsDragActive(true);
		} else if (e.type === "dragleave") {
			setIsDragActive(false);
		}
	};

	const handleDrop = (e) => {
		e.preventDefault();
		e.stopPropagation();
		setIsDragActive(false);

		if (e.dataTransfer.files && e.dataTransfer.files[0]) {
			const file = e.dataTransfer.files[0];
			validateAndSelectFile(file);
		}
	};

	const handleChange = (e) => {
		e.preventDefault();
		if (e.target.files && e.target.files[0]) {
			const file = e.target.files[0];
			validateAndSelectFile(file);
			e.target.value = ''; // Reset input value so same file can be re-selected
		}
	};

	const validateAndSelectFile = (file) => {
		const extension = file.name.split('.').pop().toLowerCase();
		const allowed = ['json', 'csv', 'xlsx', 'xls'];
		if (!allowed.includes(extension)) {
			alert('Unsupported file format! Please upload JSON, CSV, or XLSX files only.');
			return;
		}
		onFileSelected(file);
	};

	const onButtonClick = () => {
		fileInputRef.current.click();
	};

	const formatBytes = (bytes, decimals = 2) => {
		if (bytes === 0) return '0 Bytes';
		const k = 1024;
		const dm = decimals < 0 ? 0 : decimals;
		const sizes = ['Bytes', 'KB', 'MB', 'GB'];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
	};

	const handleRemove = () => {
		if (fileInputRef.current) {
			fileInputRef.current.value = ''; // Clear value on remove
		}
		onRemoveFile();
	};

	return (
		<div className="w-full flex flex-col gap-6">
			{/* Input Element */}
			<input
				ref={fileInputRef}
				type="file"
				className="hidden"
				accept=".json,.csv,.xlsx,.xls"
				onChange={handleChange}
				disabled={loading}
			/>

			{!selectedFile ? (
				/* Drag and drop area */
				<div
					onDragEnter={handleDrag}
					onDragOver={handleDrag}
					onDragLeave={handleDrag}
					onDrop={handleDrop}
					onClick={onButtonClick}
					className={`relative w-full py-12 px-6 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-4 cursor-pointer text-center select-none transition-all duration-300 backdrop-blur-xl ${
						isDragActive
							? 'border-purple-500 bg-purple-500/10 shadow-[0_0_25px_rgba(168,85,247,0.15)] scale-[1.01]'
							: 'border-white/10 bg-white/5 hover:border-purple-500/50 hover:bg-white/10 hover:shadow-[0_0_20px_rgba(255,255,255,0.02)]'
					}`}
				>
					{/* Outer border glow line */}
					<div className="absolute inset-0 rounded-2xl border border-white/5 pointer-events-none" />

					{/* Upload Icon with pulse effect */}
					<div className={`p-4 rounded-full bg-slate-800/80 border border-white/10 flex items-center justify-center shadow-lg transition-transform duration-300 ${isDragActive ? 'scale-110 text-purple-400' : 'text-slate-300'}`}>
						<Upload className="size-6 animate-bounce" />
					</div>

					<div className="space-y-1">
						<p className="text-sm font-bold text-white tracking-wide">
							Drag & Drop your institution file here
						</p>
						<p className="text-xs text-slate-400">
							or <span className="text-purple-400 font-bold underline hover:text-purple-300">Browse Files</span>
						</p>
					</div>

					<div className="flex items-center gap-2 mt-2 px-3 py-1 rounded-full bg-white/5 border border-white/5">
						<span className="size-1.5 rounded-full bg-purple-500" />
						<span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono">
							JSON &bull; CSV &bull; XLSX
						</span>
					</div>
				</div>
			) : (
				/* Preview Card of selected file */
				<div className="w-full p-5 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:scale-[1.005] hover:border-white/20 transition-all duration-300 shadow-2xl relative overflow-hidden">
					{/* Gradient backdrop reflection */}
					<div className="absolute -top-12 -left-12 w-24 h-24 rounded-full bg-purple-500/10 blur-xl pointer-events-none" />

					<div className="flex items-center gap-4 z-10">
						<div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center shadow-inner">
							<FileCode className="size-6" />
						</div>
						<div className="space-y-0.5">
							<h4 className="text-sm font-bold text-white leading-snug truncate max-w-[220px] sm:max-w-[320px]">
								{selectedFile.name}
							</h4>
							<div className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-400 font-medium">
								<span>{formatBytes(selectedFile.size)}</span>
								<span>&bull;</span>
								<span className="uppercase">{selectedFile.name.split('.').pop()} File</span>
								{selectedFile.lastModified && (
									<>
										<span>&bull;</span>
										<span>Modified {new Date(selectedFile.lastModified).toLocaleDateString()}</span>
									</>
								)}
							</div>
						</div>
					</div>

					<div className="flex items-center gap-3 self-end sm:self-auto z-10">
						<button
							onClick={handleRemove}
							disabled={loading}
							className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
						>
							<X className="size-4" />
							Remove
						</button>
						<button
							onClick={onValidate}
							disabled={loading}
							className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg hover:shadow-purple-500/25 border border-purple-500/30 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5 active:scale-95"
						>
							<CheckCircle className="size-4" />
							{loading ? 'Validating...' : 'Validate File'}
						</button>
					</div>
				</div>
			)}
		</div>
	);
}

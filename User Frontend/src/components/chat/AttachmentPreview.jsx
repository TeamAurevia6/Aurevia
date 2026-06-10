import React from 'react';
import { X, FileImage, FileVideo, FileText, File } from 'lucide-react';

export default function AttachmentPreview({ file, onRemove }) {
  if (!file) return null;

  // Helper to determine the appropriate icon
  const getFileIcon = () => {
    const type = file.type || '';
    if (type.startsWith('image/')) return <FileImage className="size-5 text-blue-500" />;
    if (type.startsWith('video/')) return <FileVideo className="size-5 text-indigo-500" />;
    if (type === 'application/pdf' || type.includes('pdf')) return <FileText className="size-5 text-red-500" />;
    if (type.includes('msword') || type.includes('word') || type.includes('officedocument')) {
      return <FileText className="size-5 text-blue-600" />;
    }
    return <File className="size-5 text-gray-500" />;
  };

  // Helper to format file size
  const formatSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div className="flex items-center gap-3 p-3 bg-white/70 backdrop-blur-md border border-white/50 shadow-md rounded-xl animate-in fade-in slide-in-from-bottom-2 duration-200">
      <div className="p-2 bg-white/80 border border-white/60 rounded-lg shadow-xs">
        {getFileIcon()}
      </div>
      
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-gray-800 truncate" title={file.name}>
          {file.name}
        </p>
        <p className="text-[10px] text-gray-500 font-medium">
          {formatSize(file.size)}
        </p>
      </div>

      <button
        onClick={onRemove}
        type="button"
        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50/50 active:scale-95 transition-all duration-200 cursor-pointer"
        aria-label="Remove attachment"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

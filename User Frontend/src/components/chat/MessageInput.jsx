import { useState, useRef, useEffect } from 'react';
import { Paperclip, Send, Smile } from 'lucide-react';
import AttachmentPreview from './AttachmentPreview';
import EmojiPicker from 'emoji-picker-react';

export default function MessageInput({
	onSendMessage,
	currentUserId,
	receiverId,
	socket,
}) {
	const [text, setText] = useState('');
	const [showEmoji, setShowEmoji] = useState(false);
	const [attachment, setAttachment] = useState(null);
	const [isTyping, setIsTyping] = useState(false);
	const fileInputRef = useRef(null);
	const textareaRef = useRef(null);
	const typingTimeoutRef = useRef(null);

	const insertEmoji = (emoji) => {
		const el = textareaRef.current;
		if (!el) return;

		const start = el.selectionStart;
		const end = el.selectionEnd;

		const newText = text.slice(0, start) + emoji + text.slice(end);
		setText(newText);

		requestAnimationFrame(() => {
			el.selectionStart = el.selectionEnd = start + emoji.length;
			el.focus();
		});

		setShowEmoji(false);
	};

	// Clear states when recipient changes
	useEffect(() => {
		setText('');
		setAttachment(null);
		if (isTyping) {
			handleStopTyping();
		}
	}, [receiverId]);

	// Handle typing socket events
	const handleStartTyping = () => {
		if (!socket || isTyping) return;
		setIsTyping(true);
		socket.emit('typing', {
			senderId: currentUserId,
			receiverId,
			isTyping: true,
		});
	};

	const handleStopTyping = () => {
		if (!socket) return;
		setIsTyping(false);
		socket.emit('typing', {
			senderId: currentUserId,
			receiverId,
			isTyping: false,
		});
	};

	const handleInputChange = (e) => {
		setText(e.target.value);

		// Trigger typing event
		handleStartTyping();

		// Reset stop typing timeout
		if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

		typingTimeoutRef.current = setTimeout(() => {
			handleStopTyping();
		}, 2000);
	};

	// Handle file selection
	const handleFileChange = (e) => {
		const file = e.target.files?.[0];
		if (!file) return;

		// Limit size to 100MB
		const MAX_SIZE = 100 * 1024 * 1024; // 100MB
		if (file.size > MAX_SIZE) {
			alert('File size exceeds 100MB limit.');
			return;
		}

		const reader = new FileReader();
		reader.onload = (event) => {
			setAttachment({
				name: file.name,
				type: file.type,
				size: file.size,
				data: event.target.result, // base64 representation
			});
		};
		reader.readAsDataURL(file);

		// Reset file input value
		if (fileInputRef.current) fileInputRef.current.value = '';
	};

	const triggerFileInput = () => {
		fileInputRef.current?.click();
	};

	const handleSend = (e) => {
		if (e) e.preventDefault();
		if (!text.trim() && !attachment) return;

		// Send message to parent handler
		onSendMessage(text.trim(), attachment);

		// Reset states
		setText('');
		setAttachment(null);
		handleStopTyping();

		// Refocus input
		textareaRef.current?.focus();
	};

	const handleKeyDown = (e) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	// Cleanup timers on unmount
	useEffect(() => {
		return () => {
			if (typingTimeoutRef.current)
				clearTimeout(typingTimeoutRef.current);
		};
	}, []);

	const isSendDisabled = !text.trim() && !attachment;

	return (
		<div className='p-3 border-t border-white/40 bg-white/40 backdrop-blur-xl rounded-b-2xl'>
			{/* File Attachment Preview */}
			{attachment && (
				<div className='mb-2.5'>
					<AttachmentPreview
						file={attachment}
						onRemove={() => setAttachment(null)}
					/>
				</div>
			)}

			<form onSubmit={handleSend} className='flex items-center gap-2'>
				{/* Hidden File Input */}
				<input
					type='file'
					ref={fileInputRef}
					onChange={handleFileChange}
					className='hidden'
					accept='image/*,video/*,application/pdf,.doc,.docx,.xls,.xlsx'
				/>

				{/* Paperclip Button */}
				<button
					type='button'
					onClick={triggerFileInput}
					className='p-2.5 rounded-xl border border-white/50 bg-white/60 hover:bg-white/80 text-gray-500 hover:text-gray-800 active:scale-95 transition-all duration-200 cursor-pointer shrink-0'
					title='Add attachment (Max 100MB)'
				>
					<Paperclip className='size-[18px]' />
				</button>

				{/* Smile Button */}
				<button
					type='button'
					onClick={() => setShowEmoji((prev) => !prev)}
					className='p-2.5 rounded-xl border border-white/50 bg-white/60 hover:bg-white/80 text-gray-500 hover:text-cyan-600 active:scale-95 transition-all duration-200 cursor-pointer shrink-0'
					title='Add emoji'
				>
					<Smile className='size-[18px]' />
				</button>

				{/* Text Area */}
				<div className='flex-1 relative flex items-center'>
					<textarea
						ref={textareaRef}
						value={text}
						onChange={handleInputChange}
						onKeyDown={handleKeyDown}
						placeholder='Type a message...'
						rows={1}
						className='w-full max-h-24 min-h-[40px] resize-none overflow-y-auto rounded-xl border border-white/50 bg-white/60 px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 backdrop-blur-md focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/15'
					/>

					{/* Emoji Picker Popup */}
					{showEmoji && (
						<>
							<div
								className='fixed inset-0 z-10'
								onClick={() => setShowEmoji(false)}
							/>
							<div className='absolute bottom-full right-0 z-20 mb-2 rounded-2xl border border-cyan-100 bg-white shadow-2xl shadow-cyan-200/30'>
								<EmojiPicker
									onEmojiClick={(emojiData) =>
										insertEmoji(emojiData.emoji)
									}
									width={300}
									height={350}
									skinTonesDisabled
									searchDisabled
								/>
							</div>
						</>
					)}
				</div>

				{/* Send Button */}
				<button
					type='submit'
					disabled={isSendDisabled}
					className={`p-2.5 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 ${
						isSendDisabled
							? 'bg-gray-300/40 text-gray-400 cursor-not-allowed border border-transparent'
							: 'bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-[0_0_12px_rgba(6,182,212,0.25)] hover:shadow-[0_0_18px_rgba(6,182,212,0.4)] active:scale-95 cursor-pointer'
					}`}
					title='Send message'
				>
					<Send className='size-[18px]' />
				</button>
			</form>
		</div>
	);
}

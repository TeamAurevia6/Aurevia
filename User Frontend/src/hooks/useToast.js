import { useState, useCallback } from 'react';

let toastId = 0;

/**
 * useToast — lightweight toast notification hook.
 *
 * Returns:
 *   toasts    – array of { id, message, type }
 *   addToast  – (message, type?) → void
 *   removeToast – (id) → void
 */
export default function useToast() {
	const [toasts, setToasts] = useState([]);

	const addToast = useCallback((message, type = 'success') => {
		const id = ++toastId;
		setToasts((prev) => [...prev, { id, message, type }]);

		// Auto-dismiss after 3 seconds
		setTimeout(() => {
			setToasts((prev) => prev.filter((t) => t.id !== id));
		}, 3000);
	}, []);

	const removeToast = useCallback((id) => {
		setToasts((prev) => prev.filter((t) => t.id !== id));
	}, []);

	return { toasts, addToast, removeToast };
}

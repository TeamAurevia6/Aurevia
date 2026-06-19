// Patch localStorage dynamically to support Demo Mode isolation
const originalGetItem = localStorage.getItem;
const originalSetItem = localStorage.setItem;
const originalRemoveItem = localStorage.removeItem;

localStorage.getItem = function (key) {
	if (sessionStorage.getItem('demoMode')) {
		const sessVal = sessionStorage.getItem(key);
		if (sessVal !== null) {
			return sessVal;
		}
		return originalGetItem.call(localStorage, key);
	}
	return originalGetItem.call(localStorage, key);
};

localStorage.setItem = function (key, value) {
	if (sessionStorage.getItem('demoMode')) {
		sessionStorage.setItem(key, value);
		window.dispatchEvent(new StorageEvent('storage', {
			key,
			newValue: value,
			storageArea: sessionStorage
		}));
		return;
	}
	originalSetItem.call(localStorage, key, value);
};

localStorage.removeItem = function (key) {
	if (sessionStorage.getItem('demoMode')) {
		sessionStorage.removeItem(key);
		window.dispatchEvent(new StorageEvent('storage', {
			key,
			newValue: null,
			storageArea: sessionStorage
		}));
		return;
	}
	originalRemoveItem.call(localStorage, key);
};

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')).render(
	<StrictMode>
		<QueryClientProvider client={queryClient}>
			<App />
		</QueryClientProvider>
	</StrictMode>,
);


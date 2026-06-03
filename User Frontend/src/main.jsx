import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom';
import './index.css'
import App from './App.jsx'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// import { InternetIdentityProvider } from './contexts/InternetIdentityContext';
// import { NavigationGuardProvider } from './contexts/NavigationGuardContext';
// import { DemoModeProvider } from './contexts/DemoModeContext';
// import { HelpdeskProvider } from './contexts/HelpdeskContext';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')).render(
	<StrictMode>
		<QueryClientProvider client={queryClient}>
			{/* <InternetIdentityProvider> */}
			{/* <NavigationGuardProvider> */}
			{/* <DemoModeProvider> */}
			{/* <HelpdeskProvider> */}
			<BrowserRouter>
				<App />
			</BrowserRouter>
			{/* </HelpdeskProvider> */}
			{/* </DemoModeProvider> */}
			{/* </NavigationGuardProvider> */}
			{/* </InternetIdentityProvider> */}
		</QueryClientProvider>
	</StrictMode>,
);

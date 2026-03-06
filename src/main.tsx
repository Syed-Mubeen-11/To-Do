import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element');

import { InsforgeProvider } from '@insforge/react';
import { insforge } from './lib/insforge';

createRoot(rootElement).render(
  <StrictMode>
    <InsforgeProvider client={insforge as any}>
      <App />
    </InsforgeProvider>
  </StrictMode>
);

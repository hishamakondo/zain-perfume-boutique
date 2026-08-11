import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {installLocalApi} from './lib/localApi';

// Install the client-side API shim BEFORE the app renders, so every
// fetch("/api/...") call is served locally (catalog, auth, orders,
// reviews, scent quiz) — no backend required.
installLocalApi();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

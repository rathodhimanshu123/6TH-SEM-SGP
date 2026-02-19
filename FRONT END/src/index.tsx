import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

// Clear all localStorage to prevent JSON parse errors
try {
    localStorage.clear();
    sessionStorage.clear();
} catch (e) {
    console.warn('Could not clear storage:', e);
}

const root = ReactDOM.createRoot(
    document.getElementById('root') as HTMLElement
);

root.render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);

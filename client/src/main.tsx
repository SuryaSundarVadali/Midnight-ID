import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { MidnightProvider } from './wallet';
import { AuthProvider } from './contexts/auth-context';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MidnightProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MidnightProvider>
  </React.StrictMode>
);

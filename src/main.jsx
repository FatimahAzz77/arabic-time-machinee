import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import AuthGate from './components/AuthGate.jsx';
import { GameProvider } from './context/GameContext.jsx';
import { validateData } from './game/validate.js';
import D from './data/index.js';
import './styles/main.css';

if (import.meta.env.DEV) { window.__atm = { D };  const errs = validateData(); if (errs.length) console.error('[data] masalah validasi:', errs); }
createRoot(document.getElementById('root')).render(
  <React.StrictMode><BrowserRouter><AuthGate>{user => <GameProvider key={user.id} userId={user.id}><App /></GameProvider>}</AuthGate></BrowserRouter></React.StrictMode>
);

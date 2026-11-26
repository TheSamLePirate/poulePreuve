import React from 'react';
import { createRoot } from 'react-dom/client';
import { ProofStudioApp } from './components/apps/ProofStudioApp.tsx';
import './index.css';
createRoot(document.getElementById('root')!).render(<ProofStudioApp />);

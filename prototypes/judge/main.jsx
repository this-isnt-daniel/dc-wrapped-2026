import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Deck } from './deck';

createRoot(document.getElementById('root')).render(<StrictMode><Deck /></StrictMode>);

import { createRoot } from 'react-dom/client';
import { App } from './app';
import { makeQueryClient } from './api/queryClient';
import './styles.css';

createRoot(document.getElementById('root')!).render(<App queryClient={makeQueryClient()} />);

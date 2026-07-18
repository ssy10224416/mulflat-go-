import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import './styles.css';
import './styles-scan.css';
import './styles-battle.css';
import './styles-battle-shell.css';
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);

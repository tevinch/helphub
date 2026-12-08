import { hydrateRoot } from 'react-dom/client';
import '@mantine/core/styles.css';
import './app.css';
import { App } from './App';
const selected = new URLSearchParams(window.location.search).get('force');
const forcedTheme = selected === 'light' || selected === 'dark' ? selected : undefined;
hydrateRoot(document.getElementById('root')!, <App forcedTheme={forcedTheme} />);

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import '@fontsource/fusion-pixel-12px-proportional-sc/latin-400.css';
import '@fontsource/fusion-pixel-12px-proportional-sc/extra-400.css';
import './styles/tokens.css';
import { AppProvider } from './app/AppContext';
import { App } from './app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>
);

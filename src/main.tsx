import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

try {
  console.log('Mounting React App...');
  const root = createRoot(document.getElementById('root')!);
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  console.log('React App mounted successfully');
} catch (error) {
  console.error('Failed to mount React App:', error);
  document.body.innerHTML = `<div style="color: red; padding: 20px;">
    <h1>Failed to start app</h1>
    <pre>${error instanceof Error ? error.message : String(error)}</pre>
  </div>`;
}

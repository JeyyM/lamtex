import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {PersistQueryClientProvider} from '@tanstack/react-query-persist-client';
import App from './App.tsx';
import {queryClient, queryPersister, SAVED_READ_BUSTER, SAVED_READ_MAX_AGE_MS} from './lib/queryClient';
import './index.css';

// Prevent scroll wheel from changing number input values globally.
// Blurring the input hands scroll back to the page without preventing the wheel event.
document.addEventListener(
  'wheel',
  () => {
    if (
      document.activeElement instanceof HTMLInputElement &&
      document.activeElement.type === 'number'
    ) {
      document.activeElement.blur();
    }
  },
  { passive: true },
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: queryPersister,
        maxAge: SAVED_READ_MAX_AGE_MS,
        buster: SAVED_READ_BUSTER,
      }}
    >
      <App />
    </PersistQueryClientProvider>
  </StrictMode>,
);

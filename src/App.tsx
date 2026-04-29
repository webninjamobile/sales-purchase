import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppRouter } from './app/Router';
import { useAuthStore } from './modules/auth/authStore';
import { initializeData } from './app/initData';

function App() {
  const init = useAuthStore(s => s.init);

  useEffect(() => {
    initializeData();
    init();
  }, []);

  return (
    <BrowserRouter>
      <AppRouter />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: { fontSize: '14px', borderRadius: '10px', padding: '12px 16px' },
          success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
          error: { iconTheme: { primary: '#dc2626', secondary: '#fff' } },
        }}
      />
    </BrowserRouter>
  );
}

export default App;

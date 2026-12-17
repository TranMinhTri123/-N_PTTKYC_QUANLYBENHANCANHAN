import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import 'dayjs/locale/vi';
import dayjs from 'dayjs';

import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './theme/ThemeProvider';
import AppRoutes from './routes/AppRoutes';
import ErrorBoundary from './components/ErrorBoundary';

// Cấu hình ngôn ngữ tiếng Việt mặc định cho dayjs
dayjs.locale('vi');

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <ThemeProvider>
            <AppRoutes />
          </ThemeProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import ErrorBoundary from './components/ErrorBoundary';

// Layout
import Layout from './components/layout/Layout';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Workspace from './pages/Workspace';
// import Collections from './pages/Collections';
// import RequestPage from './pages/RequestPage';
// import History from './pages/History';
// import Reports from './pages/Reports';
// import Profile from './pages/Profile';

function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary name="App">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ResetPassword />} />

          {/* Protected Routes */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/workspace" replace />} />
            <Route path="workspace" element={<Workspace />} />
            <Route path="dashboard" element={<Dashboard />} />
            {/* <Route path="collections" element={<Collections />} /> */}
            {/* <Route path="collections/new" element={<Collections />} /> */}
            {/* <Route path="request/:id" element={<RequestPage />} /> */}
            {/* <Route path="history" element={<History />} /> */}
            {/* <Route path="reports" element={<Reports />} /> */}
            {/* <Route path="profile" element={<Profile />} /> */}
          </Route>

          {/* 404 Fallback */}
          <Route path="*" element={<Navigate to="/workspace" replace />} />
        </Routes>

        {/* Global Toast Notifications */}
        <Toaster 
          position="top-right"
          toastOptions={{
            className: 'cyber-card',
            style: {
              background: 'hsl(var(--card))',
              color: 'hsl(var(--foreground))',
              border: '1px solid hsl(var(--border))',
            },
          }}
        />
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default App;


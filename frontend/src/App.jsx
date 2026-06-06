import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard/Dashboard';

const AuthGate = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-height-screen flex flex-col items-center justify-center bg-slate-900 text-white gap-4 w-screen h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-white"></div>
        <div className="text-sm tracking-wider uppercase opacity-80">Loading EdMentor CRM Workspace...</div>
      </div>
    );
  }

  return user ? children : <Navigate to="/auth" replace />;
};

const PublicGate = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return !user ? children : <Navigate to="/" replace />;
};

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<AuthGate><Dashboard /></AuthGate>} />
            <Route path="/auth" element={<PublicGate><Auth /></PublicGate>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import AdminDashboard from './AdminDashboard';
import SalesDashboard from './SalesDashboard';
import SupportDashboard from './SupportDashboard';

const VALID_TABS = {
  admin: ['dashboard', 'users', 'leads', 'pipeline', 'customers', 'tickets', 'b2b', 'comms', 'reports', 'activity'],
  sales: ['dashboard', 'leads', 'pipeline', 'b2b', 'comms', 'reports'],
  support: ['dashboard', 'tickets', 'reports']
};

const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    const role = user?.role;
    if (hash && role && VALID_TABS[role]?.includes(hash)) {
      return hash;
    }
    return 'dashboard';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync state to URL hash
  useEffect(() => {
    window.location.hash = activeTab;
  }, [activeTab]);

  // Sync hash change back to state (e.g. forward/back buttons)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      const role = user?.role;
      if (hash && role && VALID_TABS[role]?.includes(hash)) {
        setActiveTab(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [user]);

  // Reset or initialize tab on user login / role change
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    const role = user?.role;
    if (hash && role && VALID_TABS[role]?.includes(hash)) {
      setActiveTab(hash);
    } else {
      setActiveTab('dashboard');
    }
  }, [user]);

  if (!user) return null;

  const renderDashboardContent = () => {
    switch (user.role) {
      case 'admin':
        return <AdminDashboard activeTab={activeTab} />;
      case 'sales':
        return <SalesDashboard activeTab={activeTab} />;
      case 'support':
        return <SupportDashboard activeTab={activeTab} />;
      default:
        return (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 font-medium">
            Invalid or unauthorized employee role.
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 relative">
      {/* Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
      />

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-30 md:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        {/* Header */}
        <Header activeTab={activeTab} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        {/* Dynamic scrollable body */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {renderDashboardContent()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import AdminDashboard from './AdminDashboard';
import SalesDashboard from './SalesDashboard';
import SupportDashboard from './SupportDashboard';

const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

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
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header activeTab={activeTab} />

        {/* Dynamic scrollable body */}
        <main className="flex-1 overflow-y-auto p-8">
          {renderDashboardContent()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;

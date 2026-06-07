import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, UserCheck, Target, Kanban, LifeBuoy, Building2,
  Mail, ClipboardList, LogOut, BookOpen, BarChart3
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();

  if (!user) return null;

  // Define tabs available for each role
  const getTabsForRole = () => {
    switch (user.role) {
      case 'admin':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'users', label: 'User Management', icon: Users },
          { id: 'leads', label: 'Leads Management', icon: Target },
          { id: 'pipeline', label: 'Sales Pipeline', icon: Kanban },
          { id: 'customers', label: 'Student Directory', icon: UserCheck },
          { id: 'tickets', label: 'Support Tickets', icon: LifeBuoy },
          { id: 'b2b', label: 'B2B Organizations', icon: Building2 },
          { id: 'comms', label: 'Communications', icon: Mail },
          { id: 'reports', label: 'Reporting & Analytics', icon: BarChart3 },
          { id: 'activity', label: 'Activity Logs', icon: ClipboardList }
        ];
      case 'sales':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'leads', label: 'My Leads', icon: Target },
          { id: 'pipeline', label: 'Sales Pipeline', icon: Kanban },
          { id: 'b2b', label: 'B2B Client Desk', icon: Building2 },
          { id: 'comms', label: 'Outreach Center', icon: Mail },
          { id: 'reports', label: 'Sales Reporting', icon: BarChart3 }
        ];
      case 'support':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'tickets', label: 'My Ticket Queue', icon: LifeBuoy },
          { id: 'reports', label: 'Support Metrics', icon: BarChart3 }
        ];
      default:
        return [];
    }
  };

  const tabs = getTabsForRole();

  return (
    <aside className={`w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col justify-between select-none fixed inset-y-0 left-0 z-40 transition-transform duration-300 md:relative md:translate-x-0 ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    }`}>
      <div className="flex flex-col gap-6 p-6 overflow-y-auto flex-1">
        {/* Brand header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <BookOpen size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-md font-bold tracking-tight text-white font-display">EdMentor CRM</h1>
              <p className="text-[9px] text-slate-500 font-bold tracking-wider uppercase -mt-0.5">Workspace</p>
            </div>
          </div>
          {/* Close button inside mobile menu */}
          <button 
            onClick={() => setIsOpen(false)}
            className="md:hidden p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab list */}
        <nav className="flex flex-col gap-1.5 mt-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsOpen(false);
                }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-150 text-left cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                    : 'hover:bg-slate-800 hover:text-white text-slate-400'
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User profile segment */}
      <div className="p-4 border-t border-slate-850 flex flex-col gap-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-sm font-semibold text-white uppercase border border-slate-700">
            {user.name.charAt(0)}
          </div>
          <div className="flex flex-col truncate">
            <span className="text-xs font-bold text-white truncate">{user.name}</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase truncate">{user.role}</span>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut size={14} />
          <span>Logout Session</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

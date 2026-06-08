import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bell, CheckSquare, ShieldAlert, Info } from 'lucide-react';

const Header = ({ activeTab, toggleSidebar, realtimeTrigger }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/notifications', {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const json = await res.json();
      if (json.success) {
        setNotifications(json.data);
      }
    } catch (err) {
      console.error('Fetch notifications error:', err);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // refresh every minute
    return () => clearInterval(interval);
  }, [fetchNotifications, realtimeTrigger]);

  const markAsRead = async (id) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const json = await res.json();
      if (json.success) {
        // Update local state
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      }
    } catch (err) {
      console.error('Mark read error:', err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard Overview';
      case 'users': return 'Employee Directory & User Management';
      case 'leads': return 'Leads Desk';
      case 'pipeline': return 'Sales Pipeline';
      case 'tickets': return 'Support Helpdesk';
      case 'b2b': return 'B2B Client Desk';
      case 'comms': return 'Communication Outreach';
      case 'reports': return 'Reporting Analytics';
      case 'activity': return 'System Activity Audit';
      default: return 'EdMentor Portal';
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between z-10 relative">
      <div className="flex items-center gap-3">
        {/* Hamburger button on mobile */}
        <button
          onClick={toggleSidebar}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-600 md:hidden focus:outline-none cursor-pointer"
        >
          <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Title */}
        <h2 className="text-md md:text-lg font-bold text-slate-800 font-display tracking-tight truncate">
          {getTabTitle()}
        </h2>
      </div>

      {/* Action tray */}
      <div className="flex items-center gap-6">
        {/* Notification bell */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-10 h-10 rounded-full hover:bg-slate-50 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors focus:outline-none cursor-pointer"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-[9px] font-bold text-white flex items-center justify-center rounded-full border-2 border-white">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Dropdown */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-2">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Alerts & Messages</span>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-semibold text-slate-600">{unreadCount} New</span>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-slate-400 text-xs font-medium">
                    No notifications or updates.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markAsRead(n.id)}
                      className={`px-4 py-3 border-b border-slate-50 flex gap-3 cursor-pointer hover:bg-slate-50 transition-colors ${
                        !n.isRead ? 'bg-blue-50/20' : 'opacity-60'
                      }`}
                    >
                      <div className="mt-0.5">
                        {n.type === 'Warning' || n.type === 'Alert' ? (
                          <ShieldAlert size={16} className="text-amber-500" />
                        ) : n.type === 'Success' ? (
                          <CheckSquare size={16} className="text-emerald-500" />
                        ) : (
                          <Info size={16} className="text-blue-500" />
                        )}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className={`text-xs font-bold text-slate-800 ${!n.isRead ? '' : 'font-normal'}`}>
                          {n.title}
                        </span>
                        <span className="text-[11px] text-slate-500 leading-tight">
                          {n.message}
                        </span>
                        <span className="text-[9px] text-slate-400 font-semibold mt-1">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User identification */}
        <div className="flex items-center gap-3 border-l border-slate-200 pl-6 select-none">
          <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-sm">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-800 leading-none">{user.name}</span>
            <span className="text-[10px] text-slate-400 font-bold uppercase mt-1 leading-none">{user.role}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

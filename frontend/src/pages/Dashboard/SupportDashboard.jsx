import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  LifeBuoy, Calendar, Clock, BarChart3, AlertTriangle, CheckCircle2, Info, PlusCircle
} from 'lucide-react';

const SupportDashboard = ({ activeTab, realtimeTrigger }) => {
  const { user } = useAuth();
  const { addToast } = useToast();

  // Unified data stores
  const [tickets, setTickets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [supportUsers, setSupportUsers] = useState([]);
  const [supportReport, setSupportReport] = useState({ ticketCategories: [], avgResolutionTime: 0, engineerPerformance: [] });

  // Dialog state
  const [updateTicketId, setUpdateTicketId] = useState(null);
  const [updateFields, setUpdateFields] = useState({ status: 'In Progress', note: '' });

  // Ticket creation state
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({ customerName: '', customerId: '', issueType: 'Technical', description: '', priority: 'Medium', assignedTo: '' });

  const loadSupportData = useCallback(async () => {
    if (!user) return;
    try {
      const headers = { 'Authorization': `Bearer ${user.token}` };

      // Retrieve tickets
      const res = await fetch('/api/tickets', { headers });
      const json = await res.json();
      if (json.success) setTickets(json.data);

      // Retrieve SLA report metrics
      const resRep = await fetch('/api/reports/support', { headers });
      const jsonRep = await resRep.json();
      if (jsonRep.success) setSupportReport(jsonRep.data);

      // Fetch customers to associate the ticket
      const resCust = await fetch('/api/customers', { headers });
      const jsonCust = await resCust.json();
      if (jsonCust.success) setCustomers(jsonCust.data);

      // Fetch support users
      const resUsers = await fetch('/api/users', { headers });
      const jsonUsers = await resUsers.json();
      if (jsonUsers.success) setSupportUsers(jsonUsers.data);

    } catch (err) {
      console.error('Error loading support data:', err);
    }
  }, [user, realtimeTrigger]);

  useEffect(() => {
    loadSupportData();
  }, [loadSupportData]);

  // Update ticket status / logs
  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/tickets/${updateTicketId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(updateFields)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Ticket resolved/updated successfully!', 'success');
        setUpdateTicketId(null);
        setUpdateFields({ status: 'In Progress', note: '' });
        loadSupportData();
      }
    } catch (err) {
      addToast('Error updating ticket', 'error');
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(newTicket)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Support ticket created successfully!', 'success');
        setTicketModalOpen(false);
        setNewTicket({ customerName: '', customerId: '', issueType: 'Technical', description: '', priority: 'Medium', assignedTo: '' });
        loadSupportData();
      } else {
        addToast(json.message || 'Failed to create ticket', 'error');
      }
    } catch (err) {
      addToast('Error creating ticket', 'error');
    }
  };

  const openTickets = tickets.filter(t => ['Open', 'Assigned', 'In Progress'].includes(t.status));
  const resolvedTickets = tickets.filter(t => ['Resolved', 'Closed'].includes(t.status));

  return (
    <div className="w-full flex flex-col gap-6 text-xs">
      
      {/* ── 1. SUPPORT ENGINEER STATISTICS ── */}
      {activeTab === 'dashboard' && (
        <div className="flex flex-col gap-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assigned Tickets</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {tickets.length || 0}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold mt-1">
                  Assigned directly to you
                </span>
              </div>
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                <LifeBuoy size={22} />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Open issues</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {openTickets.length}
                </span>
                <span className="text-[10px] text-rose-600 font-bold mt-1">
                  Awaiting resolutions
                </span>
              </div>
              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-lg flex items-center justify-center">
                <AlertTriangle size={22} />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Resolved SLA</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {resolvedTickets.length}
                </span>
                <span className="text-[10px] text-emerald-600 font-bold mt-1">
                  SLA compliance
                </span>
              </div>
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
                <CheckCircle2 size={22} />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Average Resolution</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {supportReport.avgResolutionTime || 0}m
                </span>
                <span className="text-[10px] text-slate-400 font-semibold mt-1">
                  Minutes per closure
                </span>
              </div>
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center">
                <Clock size={22} />
              </div>
            </div>
          </div>

          {/* Ticket categories chart */}
          <div className="glass-panel p-6 rounded-xl flex flex-col gap-4 max-w-md">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Support Issues by Category</h3>
            <div className="flex flex-col gap-3 mt-2">
              {supportReport.ticketCategories.map((cat, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-755">
                    <span>{cat.issueType} Issues</span>
                    <span>{cat.count} ticket(s)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: `${Math.min(100, (cat.count / 5) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── 2. TICKET QUEUE LIST ── */}
      {activeTab === 'tickets' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">My Support Ticket Queue</h3>
            <button
              onClick={() => {
                setTicketModalOpen(true);
                setNewTicket(prev => ({ ...prev, assignedTo: user.id }));
              }}
              className="btn-primary flex items-center gap-2 py-2 text-xs font-semibold cursor-pointer"
            >
              <PlusCircle size={14} /> Create Ticket
            </button>
          </div>

          <div className="glass-panel rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <th className="p-4">Ticket ID</th>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Issue Category</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4 font-bold text-blue-600">{t.ticketId}</td>
                    <td className="p-4 font-semibold text-slate-800">{t.customerName}</td>
                    <td className="p-4 text-slate-600">{t.issueType}</td>
                    <td className="p-4 text-slate-500 max-w-xs truncate">{t.description}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        t.priority === 'Critical' ? 'bg-red-200 text-red-800' :
                        t.priority === 'High' ? 'bg-red-100 text-red-700' :
                        t.priority === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold uppercase text-[9px]">
                        {t.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => { setUpdateTicketId(t.id); setUpdateFields({ status: t.status, note: '' }); }}
                        className="px-2.5 py-1 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 text-[10px] font-bold focus:outline-none cursor-pointer"
                      >
                        Update Ticket
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Update ticket dialog */}
          {updateTicketId && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleUpdateTicket} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Triage Ticket Update</h3>
                  <button type="button" onClick={() => setUpdateTicketId(null)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Set Ticket Status</label>
                  <select
                    value={updateFields.status}
                    onChange={(e) => setUpdateFields({...updateFields, status: e.target.value})}
                    className="form-select"
                  >
                    <option value="In Progress">In Progress</option>
                    <option value="Waiting for Customer">Waiting for Customer</option>
                    <option value="Resolved">Resolved (Close Issue)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Timeline / Resolution Notes</label>
                  <textarea
                    required
                    rows="3"
                    value={updateFields.note}
                    onChange={(e) => setUpdateFields({...updateFields, note: e.target.value})}
                    className="form-input"
                    placeholder="Provide details regarding actions taken or instructions provided..."
                  />
                </div>
                <button type="submit" className="btn-primary mt-2">Publish Update</button>
              </form>
            </div>
          )}

          {/* Ticket Creation dialog */}
          {ticketModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateTicket} className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Create Support Ticket</h3>
                  <button type="button" onClick={() => setTicketModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Associated Customer</label>
                  <select
                    value={newTicket.customerId}
                    onChange={(e) => {
                      const selected = customers.find(c => String(c.id) === e.target.value);
                      setNewTicket({
                        ...newTicket,
                        customerId: e.target.value,
                        customerName: selected ? selected.name : ''
                      });
                    }}
                    className="form-select"
                  >
                    <option value="">Select Customer (Optional)...</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.programPurchased})</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Customer Name (Fallback/New)</label>
                  <input
                    type="text"
                    required
                    value={newTicket.customerName}
                    onChange={(e) => setNewTicket({...newTicket, customerName: e.target.value})}
                    className="form-input"
                    placeholder="Enter customer name if not in list"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Issue Category</label>
                    <select
                      value={newTicket.issueType}
                      onChange={(e) => setNewTicket({...newTicket, issueType: e.target.value})}
                      className="form-select"
                    >
                      <option value="Technical">Technical</option>
                      <option value="Finance">Finance</option>
                      <option value="General">General</option>
                      <option value="LMS Access">LMS Access</option>
                      <option value="Syllabus/Content">Syllabus/Content</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Priority</label>
                    <select
                      value={newTicket.priority}
                      onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})}
                      className="form-select font-semibold"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Assign Support Engineer</label>
                  <select
                    value={newTicket.assignedTo}
                    onChange={(e) => setNewTicket({...newTicket, assignedTo: e.target.value})}
                    className="form-select"
                  >
                    <option value="">Leave Unassigned...</option>
                    {supportUsers.filter(u => u.role === 'support').map(u => (
                      <option key={u.id || u._id} value={u.id || u._id}>{u.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Description of Issue</label>
                  <textarea
                    required
                    rows="3"
                    value={newTicket.description}
                    onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                    className="form-input"
                    placeholder="Provide details about the issue..."
                  />
                </div>
                <button type="submit" className="btn-primary mt-2">Publish Ticket</button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ── 3. REPORTING / SLA METRICS ── */}
      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
          {/* Issue breakdown */}
          <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
            <h4 className="font-bold text-slate-850 uppercase tracking-wider">Ticket Category Distribution</h4>
            <div className="flex flex-col gap-3 mt-2">
              {supportReport.ticketCategories.map((cat, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-650">
                    <span>{cat.issueType}</span>
                    <span>{cat.count} ticket(s)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: `${Math.min(100, (cat.count / 5) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Average SLAs info */}
          <div className="glass-panel p-6 rounded-xl flex flex-col gap-4 items-center justify-center text-center">
            <Clock size={40} className="text-blue-500 mb-2" />
            <h4 className="font-bold text-slate-700 uppercase tracking-wider">Average Response & Closure Time</h4>
            <span className="text-4xl font-extrabold text-slate-900 mt-2 font-display">{supportReport.avgResolutionTime || 0} Minutes</span>
            <p className="text-slate-400 max-w-xs text-[11px] leading-relaxed mt-2 font-medium">
              Average elapsed time from ticket submission to engineer resolution, computed across all completed support sessions.
            </p>
          </div>
        </div>
      )}

    </div>
  );
};

export default SupportDashboard;

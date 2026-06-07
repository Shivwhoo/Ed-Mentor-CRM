import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Target, Calendar, Mail, BarChart3, Building2, PlusCircle, CheckCircle2,
  AlertCircle, DollarSign, TrendingUp, HelpCircle
} from 'lucide-react';

const SalesDashboard = ({ activeTab }) => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [leads, setLeads] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [commsLogs, setCommsLogs] = useState([]);
  const [orgs, setOrgs] = useState([]);
  
  // Sales reports states
  const [salesReport, setSalesReport] = useState({ leadSources: [], conversionStages: [], revenue: {} });

  // Dialog toggles
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [newLead, setNewLead] = useState({ name: '', email: '', phone: '', source: 'Manual Entry', interestedProgram: '', expectedBudget: '', notes: '', priority: 'Cold' });

  const [followUpModalOpen, setFollowUpModalOpen] = useState(false);
  const [newFollowUp, setNewFollowUp] = useState({ leadId: '', followUpDate: '', type: 'Call', notes: '' });

  const [commLogModalOpen, setCommLogModalOpen] = useState(false);
  const [newCommLog, setNewCommLog] = useState({ leadId: '', channel: 'Call', subject: 'Prospecting Call', notes: '', duration: '', recipientEmail: '', sendActualEmail: false });

  const [lostLeadId, setLostLeadId] = useState(null);
  const [lostReasonText, setLostReasonText] = useState('');

  // Invoice modal state
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [invoiceData, setInvoiceData] = useState(null);
  const [invoiceLoading, setInvoiceLoading] = useState(false);

  const loadSalesData = useCallback(async () => {
    if (!user) return;
    try {
      const headers = { 'Authorization': `Bearer ${user.token}` };

      // Retrieve leads
      const resLeads = await fetch('/api/leads', { headers });
      const jsonLeads = await resLeads.json();
      if (jsonLeads.success) setLeads(jsonLeads.data);

      // Retrieve followups
      const resFollowUps = await fetch('/api/leads/follow-ups/all', { headers });
      const jsonFollow = await resFollowUps.json();
      if (jsonFollow.success) setFollowUps(jsonFollow.data);

      // Retrieve templates
      const resTemplates = await fetch('/api/comms/templates', { headers });
      const jsonT = await resTemplates.json();
      if (jsonT.success) setTemplates(jsonT.data);

      // Retrieve comm logs
      const resComms = await fetch('/api/comms/logs', { headers });
      const jsonC = await resComms.json();
      if (jsonC.success) setCommsLogs(jsonC.data.filter(log => log.senderId === user.id));

      // Retrieve B2B Orgs
      const resOrgs = await fetch('/api/b2b', { headers });
      const jsonOrgs = await resOrgs.json();
      if (jsonOrgs.success) setOrgs(jsonOrgs.data);

      // Retrieve sales analytics
      const resReports = await fetch('/api/reports/sales', { headers });
      const jsonReports = await resReports.json();
      if (jsonReports.success) setSalesReport(jsonReports.data);

    } catch (err) {
      console.error('Error loading sales data:', err);
    }
  }, [user]);

  useEffect(() => {
    loadSalesData();
  }, [loadSalesData]);

  // Create lead
  const handleCreateLead = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ ...newLead, assignedTo: user.id })
      });
      const json = await res.json();
      if (json.success) {
        addToast('Lead recorded successfully!', 'success');
        setLeadModalOpen(false);
        setNewLead({ name: '', email: '', phone: '', source: 'Manual Entry', interestedProgram: '', expectedBudget: '', notes: '', priority: 'Cold' });
        loadSalesData();
      }
    } catch (err) {
      addToast('Error logging lead', 'error');
    }
  };

  // Schedule follow up
  const handleCreateFollowUp = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/leads/follow-ups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(newFollowUp)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Follow-up scheduled successfully', 'success');
        setFollowUpModalOpen(false);
        setNewFollowUp({ leadId: '', followUpDate: '', type: 'Call', notes: '' });
        loadSalesData();
      }
    } catch (err) {
      addToast('Error scheduling follow-up', 'error');
    }
  };

  // Log interaction manually
  const handleCreateCommLog = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/comms/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(newCommLog)
      });
      const json = await res.json();
      if (json.success) {
        addToast('Communication logged successfully', 'success');
        setCommLogModalOpen(false);
        setNewCommLog({ leadId: '', channel: 'Call', subject: 'Prospecting Call', notes: '', duration: '', recipientEmail: '', sendActualEmail: false });
        loadSalesData();
      }
    } catch (err) {
      addToast('Error logging interaction', 'error');
    }
  };

  // Complete a scheduled follow up
  const completeFollowUp = async (id) => {
    try {
      const res = await fetch(`/api/leads/follow-ups/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ status: 'Completed' })
      });
      const json = await res.json();
      if (json.success) {
        addToast('Follow-up task marked Completed', 'success');
        loadSalesData();
      }
    } catch (err) {
      addToast('Error completing follow-up', 'error');
    }
  };

  // Drag-and-drop pipeline
  const moveLeadPipeline = async (leadId, nextStage) => {
    if (nextStage === 'Lost') {
      setLostLeadId(leadId);
      return;
    }

    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ status: nextStage })
      });
      const json = await res.json();
      if (json.success) {
        addToast(`Lead stage shifted to ${nextStage}`, 'success');
        loadSalesData();
      }
    } catch (err) {
      addToast('Shift pipeline error', 'error');
    }
  };

  const handleMarkLeadLost = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/leads/${lostLeadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ status: 'Lost', lostReason: lostReasonText })
      });
      const json = await res.json();
      if (json.success) {
        addToast('Lead marked Lost, reason logged.', 'success');
        setLostLeadId(null);
        setLostReasonText('');
        loadSalesData();
      }
    } catch (err) {
      addToast('Mark lost error', 'error');
    }
  };

  // Computations for Alarm Banner and Stats
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todaysFollowUps = followUps.filter(f => {
    const fDate = new Date(f.followUpDate);
    fDate.setHours(0,0,0,0);
    return fDate.getTime() === today.getTime() && f.status === 'Pending';
  });

  const overdueFollowUps = followUps.filter(f => {
    const fDate = new Date(f.followUpDate);
    return fDate < new Date() && f.status === 'Pending';
  });

  const totalLeads = leads.length;
  const convertedLeads = leads.filter(l => l.status === 'Converted').length;
  const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;

  return (
    <div className="w-full flex flex-col gap-6 text-xs">
      
      {/* ── ALARM BANNER Segment (Module 3 Overdue Follow-ups) ── */}
      {overdueFollowUps.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-center justify-between shadow-sm animate-pulse">
          <div className="flex items-center gap-3">
            <AlertCircle size={18} className="text-rose-600" />
            <span className="font-bold">Overdue Alert: You have {overdueFollowUps.length} follow-ups past their scheduled time!</span>
          </div>
          <button 
            onClick={() => addToast('Review scheduled followups list to clear overdue alarms.', 'warning')}
            className="px-3 py-1 rounded bg-rose-600 text-white font-bold hover:bg-rose-700 cursor-pointer"
          >
            Review Now
          </button>
        </div>
      )}

      {/* ── 1. SALES EXECUTIVE METRICS ── */}
      {activeTab === 'dashboard' && (
        <div className="flex flex-col gap-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assigned Leads</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {leads.length || 0}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold mt-1">
                  Active opportunities
                </span>
              </div>
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                <Target size={22} />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Conversions</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {convertedLeads}
                </span>
                <span className="text-[10px] text-emerald-600 font-bold mt-1">
                  Conversion: {conversionRate}%
                </span>
              </div>
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
                <TrendingUp size={22} />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Today's Follow-ups</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  {todaysFollowUps.length}
                </span>
                <span className="text-[10px] text-amber-600 font-bold mt-1">
                  Scheduled for today
                </span>
              </div>
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center">
                <Calendar size={22} />
              </div>
            </div>

            <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Estimated pipeline</span>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-display">
                  ₹{(leads.reduce((sum, l) => sum + (Number(l.expectedRevenue) || 0), 0)).toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold mt-1">
                  Sum of projected values
                </span>
              </div>
              <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
                <DollarSign size={22} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Today's Follow-Up tasks list */}
            <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Action Items: Today's Follow-ups</h3>
              <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
                {todaysFollowUps.map(f => (
                  <div key={f.id} className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-slate-800">{f.lead ? f.lead.name : 'Unknown Candidate'}</span>
                      <span className="text-[10px] text-slate-500">Method: {f.type} | Notes: {f.notes}</span>
                    </div>
                    <button 
                      onClick={() => completeFollowUp(f.id)}
                      className="px-2.5 py-1 rounded bg-blue-600 text-white font-bold hover:bg-blue-700 cursor-pointer"
                    >
                      Complete
                    </button>
                  </div>
                ))}
                {todaysFollowUps.length === 0 && (
                  <span className="text-slate-400 text-center py-6">All caught up! No follow-ups remaining for today.</span>
                )}
              </div>
            </div>

            {/* Overdue list */}
            <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider text-rose-700">Action Items: Overdue Alerts</h3>
              <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
                {overdueFollowUps.map(f => (
                  <div key={f.id} className="bg-rose-50/50 p-3 rounded-lg border border-rose-200 flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-slate-800">{f.lead ? f.lead.name : 'Unknown Candidate'}</span>
                      <span className="text-[10px] text-rose-700">Scheduled: {new Date(f.followUpDate).toLocaleDateString()} | Notes: {f.notes}</span>
                    </div>
                    <button 
                      onClick={() => completeFollowUp(f.id)}
                      className="px-2.5 py-1 rounded bg-rose-600 text-white font-bold hover:bg-rose-700 cursor-pointer"
                    >
                      Complete
                    </button>
                  </div>
                ))}
                {overdueFollowUps.length === 0 && (
                  <span className="text-slate-400 text-center py-6">No overdue alarms. Great job!</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 2. MY LEADS ── */}
      {activeTab === 'leads' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">My Assigned Leads</h3>
            <div className="flex gap-2">
              <button
                onClick={() => setFollowUpModalOpen(true)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold bg-white focus:outline-none"
              >
                Schedule Follow-up
              </button>
              <button
                onClick={() => setCommLogModalOpen(true)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold bg-white focus:outline-none"
              >
                Log Interaction
              </button>
              <button
                onClick={() => setLeadModalOpen(true)}
                className="btn-primary flex items-center gap-2 py-2 text-xs font-semibold"
              >
                <PlusCircle size={14} /> Log New Lead
              </button>
            </div>
          </div>

          <div className="glass-panel rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <th className="p-4">Name</th>
                  <th className="p-4">Program / Budget</th>
                  <th className="p-4">Lead Source</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Pipeline Status</th>
                  <th className="p-4">Notes</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800">{l.name}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">{l.email} | {l.phone || 'No phone'}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-700">{l.interestedProgram || 'Unspecified'}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">Budget: ₹{(Number(l.expectedBudget) || 0).toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600 font-medium">{l.source}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        l.priority === 'Hot' ? 'bg-red-50 text-red-700' :
                        l.priority === 'Warm' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {l.priority}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold uppercase text-[9px]">
                        {l.status}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500 truncate max-w-xs">{l.notes || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Create Lead */}
          {leadModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateLead} className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Add Lead Record</h3>
                  <button type="button" onClick={() => setLeadModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Name</label>
                    <input type="text" required value={newLead.name} onChange={(e) => setNewLead({...newLead, name: e.target.value})} className="form-input" placeholder="Rohan Sharma" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Email</label>
                    <input type="email" required value={newLead.email} onChange={(e) => setNewLead({...newLead, email: e.target.value})} className="form-input" placeholder="name@domain.com" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Phone</label>
                    <input type="text" value={newLead.phone} onChange={(e) => setNewLead({...newLead, phone: e.target.value})} className="form-input" placeholder="9876543210" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Lead Source</label>
                    <select value={newLead.source} onChange={(e) => setNewLead({...newLead, source: e.target.value})} className="form-select">
                      <option value="Manual Entry">Manual Entry</option>
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="Google Ads">Google Ads</option>
                      <option value="Website">Website</option>
                      <option value="Referral">Referral</option>
                    </select>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Interested Program</label>
                  <input type="text" value={newLead.interestedProgram} onChange={(e) => setNewLead({...newLead, interestedProgram: e.target.value})} className="form-input" placeholder="Data Science" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Expected Budget (₹)</label>
                    <input type="number" value={newLead.expectedBudget} onChange={(e) => setNewLead({...newLead, expectedBudget: e.target.value})} className="form-input" placeholder="75000" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Priority</label>
                    <select value={newLead.priority} onChange={(e) => setNewLead({...newLead, priority: e.target.value})} className="form-select">
                      <option value="Hot">Hot</option>
                      <option value="Warm">Warm</option>
                      <option value="Cold">Cold</option>
                    </select>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Notes</label>
                  <textarea value={newLead.notes} onChange={(e) => setNewLead({...newLead, notes: e.target.value})} className="form-input" rows="3" placeholder="Additional comments..." />
                </div>
                <button type="submit" className="btn-primary mt-2">Log Lead</button>
              </form>
            </div>
          )}

          {/* Schedule Followup */}
          {followUpModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateFollowUp} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Schedule Follow-up Action</h3>
                  <button type="button" onClick={() => setFollowUpModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Select Lead</label>
                  <select
                    required
                    value={newFollowUp.leadId}
                    onChange={(e) => setNewFollowUp({...newFollowUp, leadId: e.target.value})}
                    className="form-select"
                  >
                    <option value="">Choose lead...</option>
                    {leads.map(l => (
                      <option key={l.id} value={l.id}>{l.name} ({l.status})</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Next Follow-up Date/Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={newFollowUp.followUpDate}
                    onChange={(e) => setNewFollowUp({...newFollowUp, followUpDate: e.target.value})}
                    className="form-input"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Interaction Type</label>
                  <select
                    value={newFollowUp.type}
                    onChange={(e) => setNewFollowUp({...newFollowUp, type: e.target.value})}
                    className="form-select"
                  >
                    <option value="Call">Call</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Email">Email</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Demo">Demo</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Notes / Objective</label>
                  <textarea
                    value={newFollowUp.notes}
                    onChange={(e) => setNewFollowUp({...newFollowUp, notes: e.target.value})}
                    className="form-input"
                    rows="3"
                    placeholder="Provide context..."
                  />
                </div>
                <button type="submit" className="btn-primary mt-2">Schedule Task</button>
              </form>
            </div>
          )}

          {/* Log interaction manually */}
          {commLogModalOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateCommLog} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Log Customer Interaction</h3>
                  <button type="button" onClick={() => setCommLogModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Select Lead</label>
                  <select
                    required
                    value={newCommLog.leadId}
                    onChange={(e) => {
                      const selectedLead = leads.find(l => String(l.id) === e.target.value);
                      setNewCommLog({
                        ...newCommLog,
                        leadId: e.target.value,
                        recipientEmail: selectedLead ? selectedLead.email : ''
                      });
                    }}
                    className="form-select"
                  >
                    <option value="">Choose lead...</option>
                    {leads.map(l => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Channel</label>
                  <select
                    value={newCommLog.channel}
                    onChange={(e) => setNewCommLog({...newCommLog, channel: e.target.value})}
                    className="form-select"
                  >
                    <option value="Call">Phone Call</option>
                    <option value="WhatsApp">WhatsApp Note</option>
                    <option value="Email">Email Message</option>
                    <option value="Meeting">Meeting Outcome</option>
                  </select>
                </div>
                {newCommLog.channel === 'Email' && (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="checkbox"
                      id="salesSendActualEmail"
                      checked={newCommLog.sendActualEmail || false}
                      onChange={(e) => setNewCommLog({...newCommLog, sendActualEmail: e.target.checked})}
                      className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 border-slate-300 cursor-pointer"
                    />
                    <label htmlFor="salesSendActualEmail" className="font-semibold text-slate-700 cursor-pointer select-none">
                      Send actual email via Resend
                    </label>
                  </div>
                )}
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Subject / Title</label>
                  <input
                    type="text"
                    required
                    value={newCommLog.subject}
                    onChange={(e) => setNewCommLog({...newCommLog, subject: e.target.value})}
                    className="form-input"
                    placeholder="Discussed placement assistance..."
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Details / Call Notes</label>
                  <textarea
                    required
                    value={newCommLog.notes}
                    onChange={(e) => setNewCommLog({...newCommLog, notes: e.target.value})}
                    className="form-input"
                    rows="3"
                    placeholder="Candidate discussed ML batch timeline..."
                  />
                </div>
                <button type="submit" className="btn-primary mt-2">Log Interaction</button>
              </form>
            </div>
          )}

        </div>
      )}

      {/* ── 3. SALES KANBAN PIPELINE BOARD ── */}
      {activeTab === 'pipeline' && (
        <div className="flex flex-col gap-4 animate-fade-in h-[calc(100vh-12rem)]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">My Sales Pipeline</h3>
            <span className="text-xs text-slate-400 font-medium">Drag to move leads between stages</span>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 h-full items-start">
            {['New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost'].map((stage) => {
              const stageLeads = leads.filter(l => l.status === stage);
              return (
                <div 
                  key={stage} 
                  className="w-72 bg-slate-100 border border-slate-250 p-4 rounded-xl flex flex-col gap-3 max-h-full shrink-0 overflow-y-auto"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    const leadId = window.draggedLeadId;
                    if (leadId) moveLeadPipeline(leadId, stage);
                  }}
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-1">
                    <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">{stage}</span>
                    <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-bold text-[10px]">{stageLeads.length}</span>
                  </div>
                  
                  {stageLeads.map((l) => (
                    <div 
                      key={l.id}
                      draggable
                      onDragStart={() => { window.draggedLeadId = l.id; }}
                      className="bg-white border border-slate-200 p-3 rounded-lg shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing flex flex-col gap-2 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 leading-tight">{l.name}</span>
                        <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-bold uppercase ${
                          l.priority === 'Hot' ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-600'
                        }`}>{l.priority}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold">{l.interestedProgram || 'Unspecified'}</span>
                      <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] text-slate-400">
                        <span>Budget: ₹{(Number(l.expectedBudget) || 0).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}

                  {stageLeads.length === 0 && (
                    <div className="text-center py-6 text-slate-400 text-[10px] font-medium border border-dashed border-slate-200 rounded-lg">
                      Empty column
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Lost Opportunity Reason Popup */}
          {lostLeadId && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleMarkLeadLost} className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Lost Reason</h3>
                  <button type="button" onClick={() => setLostLeadId(null)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-700">Lost Reason Description</label>
                  <textarea
                    required
                    rows="3"
                    value={lostReasonText}
                    onChange={(e) => setLostReasonText(e.target.value)}
                    className="form-input"
                    placeholder="Candidate dropped out because of budget, selected another provider, etc..."
                  />
                </div>
                <button type="submit" className="btn-primary mt-2">Log Rejection Reason</button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ── 4. B2B CLIENT DESK ── */}
      {activeTab === 'b2b' && (
        <div className="flex flex-col gap-4 animate-fade-in">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Registered Corporate Clients</h3>
          <div className="glass-panel rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                  <th className="p-4">Organization Name</th>
                  <th className="p-4">Industry / Size</th>
                  <th className="p-4">GST Number</th>
                  <th className="p-4">Contract Value</th>
                  <th className="p-4">Invoice Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orgs.map((org) => (
                  <tr key={org.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4 font-bold text-slate-800">{org.name}</td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span>{org.industry || 'Unspecified'}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">{org.size || 'Size N/A'}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600 font-medium">{org.gstNumber || 'GST Missing'}</td>
                    <td className="p-4 font-bold text-slate-850">
                      ₹{(Number(org.contractValue) || 0).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded font-bold uppercase text-[9px] ${
                        org.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {org.paymentStatus}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={async () => {
                          setInvoiceLoading(true);
                          try {
                            const r = await fetch(`/api/reports/invoice/org/${org.id}`, { headers: { Authorization: `Bearer ${user.token}` } });
                            const j = await r.json();
                            if (j.success) { setInvoiceData({ type: 'org', ...j.data }); setInvoiceModalOpen(true); }
                          } catch(e) { addToast('Failed to load invoice', 'error'); }
                          setInvoiceLoading(false);
                        }}
                        className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold cursor-pointer"
                      >
                        View Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── 5. OUTREACH CENTER (COMMUNICATIONS LOGS) ── */}
      {activeTab === 'comms' && (
        <div className="flex flex-col gap-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Email Templates read-only list */}
            <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">Available Marketing Templates</h3>
              <div className="flex flex-col gap-3 max-h-96 overflow-y-auto">
                {templates.map((temp) => (
                  <div key={temp.id} className="bg-slate-50 p-4 border border-slate-200 rounded-lg flex flex-col gap-1">
                    <span className="font-bold text-slate-850 text-xs">{temp.name}</span>
                    <span className="text-[10px] text-slate-400 font-semibold mb-1">Subject: {temp.subject}</span>
                    <p className="text-[11px] text-slate-600 bg-white p-2 rounded border border-slate-100 font-medium leading-relaxed">{temp.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* My Personal Interaction Logs */}
            <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">My Customer Touchpoint Logs</h3>
              <div className="flex flex-col gap-3 max-h-96 overflow-y-auto">
                {commsLogs.map((log) => (
                  <div key={log.id} className="bg-slate-50 p-4 border border-slate-200 rounded-lg flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
                      <span>{log.channel} Log</span>
                      <span>{new Date(log.createdAt).toLocaleDateString()}</span>
                    </div>
                    <span className="font-bold text-slate-800 text-xs">{log.subject}</span>
                    <p className="text-[11px] text-slate-650 font-medium italic mt-1 leading-relaxed">"{log.notes}"</p>
                    <span className="text-[9px] text-slate-400 font-bold mt-1">Recipient: {log.recipientEmail || log.recipientPhone || 'N/A'}</span>
                  </div>
                ))}
                {commsLogs.length === 0 && (
                  <span className="text-xs text-slate-400 text-center py-6">No interactions logged yet.</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 6. SALES REPORT PANEL ── */}
      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
          {/* Sources breakdown */}
          <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider">My Lead Sources Distribution</h4>
            <div className="flex flex-col gap-3 mt-2">
              {salesReport.leadSources.map((ls, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-650">
                    <span>{ls.source}</span>
                    <span>{ls.count} leads</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-violet-600 h-full rounded-full" style={{ width: `${Math.min(100, (ls.count / 10) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Status stages */}
          <div className="glass-panel p-6 rounded-xl flex flex-col gap-4">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider">Sales Funnel Conversion Rate</h4>
            <div className="flex flex-col gap-3 mt-2">
              {salesReport.conversionStages.map((cs, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-650">
                    <span>{cs.status}</span>
                    <span>{cs.count} leads</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: `${Math.min(100, (cs.count / 10) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Invoice Modal dialog */}
      {invoiceModalOpen && invoiceData && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto text-xs">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-100 my-8">
            {/* Modal toolbar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 no-print">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{invoiceData.type === 'student' ? '🎓' : '🏢'}</span>
                <div>
                  <p className="font-black text-slate-800 text-sm">{invoiceData.invoiceNumber}</p>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{invoiceData.type === 'student' ? 'Student Fee Receipt' : 'B2B Contract Invoice'}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >🖨 Print / PDF</button>
                <button onClick={() => { setInvoiceModalOpen(false); setInvoiceData(null); }} className="text-slate-400 hover:text-slate-600 font-bold text-lg leading-none cursor-pointer">✕</button>
              </div>
            </div>

            {/* Invoice Body */}
            <div id="invoice-print-area" className="p-8 text-xs text-slate-700">
              {/* Header */}
              <div className="flex items-start justify-between mb-8">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white text-sm font-black">E</div>
                    <span className="font-black text-slate-900 text-lg">EdMentor</span>
                  </div>
                  <p className="text-slate-400">Career Programs & Institutional Training</p>
                  <p className="text-slate-400 mt-0.5">support@edmentor.in · edmentor.in</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-slate-300 uppercase tracking-wider">INVOICE</p>
                  <p className="font-bold text-slate-800 mt-1">{invoiceData.invoiceNumber}</p>
                  <p className="text-slate-400 mt-0.5">Date: {invoiceData.invoiceDate}</p>
                  {invoiceData.dueDate && invoiceData.dueDate !== 'N/A' && (
                    <p className="text-amber-600 font-bold mt-0.5">Due: {invoiceData.dueDate}</p>
                  )}
                </div>
              </div>

              {/* Bill To */}
              <div className="bg-slate-50 rounded-xl p-4 mb-6">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">BILL TO</p>
                {invoiceData.type === 'student' ? (
                  <div>
                    <p className="font-black text-slate-900 text-sm">{invoiceData.student?.name}</p>
                    <p className="text-slate-500 mt-0.5">{invoiceData.student?.email} · {invoiceData.student?.phone || 'No phone'}</p>
                    <p className="text-slate-500 mt-0.5">Program: <strong>{invoiceData.student?.programPurchased}</strong> · Batch: <strong>{invoiceData.student?.batch}</strong></p>
                    <p className="text-slate-500 mt-0.5">Enrolled: {invoiceData.student?.enrollmentDate ? new Date(invoiceData.student.enrollmentDate).toLocaleDateString('en-IN') : '—'}</p>
                  </div>
                ) : (
                  <div>
                    <p className="font-black text-slate-900 text-sm">{invoiceData.org?.name}</p>
                    <p className="text-slate-500 mt-0.5">{invoiceData.org?.industry} · {invoiceData.org?.city}, {invoiceData.org?.country}</p>
                    <p className="text-slate-500 mt-0.5">GST: <strong>{invoiceData.org?.gstNumber || 'Not Provided'}</strong></p>
                    {invoiceData.org?.website && <p className="text-blue-600 mt-0.5">{invoiceData.org.website}</p>}
                  </div>
                )}
              </div>

              {/* Items Table */}
              {invoiceData.type === 'student' ? (
                <div>
                  <table className="w-full border-collapse mb-4">
                    <thead>
                      <tr className="bg-slate-800 text-white">
                        <th className="p-2.5 text-left font-semibold">Description</th>
                        <th className="p-2.5 text-right font-semibold">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-100">
                        <td className="p-2.5">
                          <p className="font-semibold text-slate-800">{invoiceData.student?.programPurchased} – Course Fees</p>
                          <p className="text-slate-400 text-[10px] mt-0.5">Batch: {invoiceData.student?.batch}</p>
                        </td>
                        <td className="p-2.5 text-right font-bold text-slate-800">₹{(invoiceData.summary?.totalFees || 0).toLocaleString('en-IN')}</td>
                      </tr>
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-50">
                        <td className="p-2.5 font-semibold">Amount Paid</td>
                        <td className="p-2.5 text-right font-bold text-emerald-600">₹{(invoiceData.summary?.amountPaid || 0).toLocaleString('en-IN')}</td>
                      </tr>
                      <tr className="bg-amber-50">
                        <td className="p-2.5 font-bold text-amber-800">Balance Due</td>
                        <td className="p-2.5 text-right font-black text-amber-700 text-base">₹{(invoiceData.summary?.pendingAmount || 0).toLocaleString('en-IN')}</td>
                      </tr>
                    </tfoot>
                  </table>

                  {/* Payment History */}
                  {(invoiceData.payments || []).length > 0 && (
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2 mt-4">PAYMENT HISTORY</p>
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="bg-slate-100 text-slate-600">
                            <th className="p-2 text-left font-semibold text-[10px]">Date</th>
                            <th className="p-2 text-left font-semibold text-[10px]">Method</th>
                            <th className="p-2 text-left font-semibold text-[10px]">Notes</th>
                            <th className="p-2 text-right font-semibold text-[10px]">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {invoiceData.payments.map((p, i) => (
                            <tr key={i} className="border-b border-slate-50">
                              <td className="p-2">{new Date(p.paymentDate).toLocaleDateString('en-IN')}</td>
                              <td className="p-2">{p.paymentMethod || '—'}</td>
                              <td className="p-2 text-slate-450">{p.notes || '—'}</td>
                              <td className="p-2 text-right font-bold text-emerald-600">₹{Number(p.amountPaid).toLocaleString('en-IN')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
                <table className="w-full border-collapse mb-4 text-xs">
                  <thead>
                    <tr className="bg-slate-800 text-white">
                      <th className="p-2.5 text-left font-semibold">Description</th>
                      <th className="p-2.5 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="p-2.5 font-semibold text-slate-800">Corporate Training Contract</td>
                      <td className="p-2.5 text-right font-bold">₹{(invoiceData.summary?.contractValue || 0).toLocaleString('en-IN')}</td>
                    </tr>
                    <tr className="border-b border-slate-100 bg-slate-50">
                      <td className="p-2.5 text-slate-500">GST Amount</td>
                      <td className="p-2.5 text-right text-slate-500">₹{(invoiceData.summary?.gstAmount || 0).toLocaleString('en-IN')}</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="bg-indigo-50">
                      <td className="p-2.5 font-black text-indigo-800">Total Payable (incl. GST)</td>
                      <td className="p-2.5 text-right font-black text-indigo-700 text-base">₹{(invoiceData.summary?.totalWithGst || 0).toLocaleString('en-IN')}</td>
                    </tr>
                  </tfoot>
                </table>
              )}

              {/* Status Badge */}
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
                <p className="text-[9px] text-slate-300 uppercase tracking-wider">Thank you for choosing EdMentor Career Programs</p>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  invoiceData.summary?.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                  invoiceData.summary?.paymentStatus === 'Partially Paid' ? 'bg-amber-100 text-amber-700' :
                  'bg-red-100 text-red-700'
                }`}>{invoiceData.summary?.paymentStatus}</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default SalesDashboard;

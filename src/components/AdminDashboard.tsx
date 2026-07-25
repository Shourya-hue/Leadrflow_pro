import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, Filter, Download, RefreshCw, Trash2, Eye, 
  Users, AlertCircle, CheckCircle2, Clock, DollarSign, 
  Inbox, Mail, ShieldAlert, Sparkles, CheckSquare, Square, X, RotateCcw
} from 'lucide-react';
import { Lead, LeadStatus, LeadStats } from '../types';
import { LeadDetailModal } from './LeadDetailModal';
import { EmailCenterModal } from './EmailCenterModal';
import { MetricsSummarySection } from './MetricsSummarySection';
import { LeadFilters, SearchScope, SortOption } from './LeadFilters';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';

interface AdminDashboardProps {
  onNavigatePublic: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigatePublic }) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Advanced Filtering State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchScope, setSearchScope] = useState<SearchScope>('all');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [budgetFilter, setBudgetFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [selectedLeadIds, setSelectedLeadIds] = useState<number[]>([]);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState<boolean>(false);
  const [deletingBulk, setDeletingBulk] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const [stats, setStats] = useState<LeadStats>({
    total: 0,
    newCount: 0,
    contactedCount: 0,
    closedCount: 0,
    lostCount: 0,
    estimatedPipelineValue: 0,
  });

  // Fetch leads and stats from Express API
  const fetchLeads = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/leads');
      const data = await res.json();
      if (data.success) {
        setLeads(data.leads || []);
      } else {
        setError(data.message || 'Failed to load leads');
      }

      // Fetch stats
      const statsRes = await fetch('/api/stats');
      const statsData = await statsRes.json();
      if (statsData.success) {
        setStats(statsData.stats);
      }
    } catch (err) {
      console.error('Error loading leads:', err);
      setError('Unable to connect to lead backend server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSearchScope('all');
    setStatusFilter('All');
    setBudgetFilter('All');
    setSortBy('newest');
  };

  // Update lead status
  const handleStatusChange = async (id: number, newStatus: LeadStatus) => {
    if (newStatus === 'Lost') {
      if (!confirm(`Mark project #${id} as Lost? The lead information will be permanently deleted from the database and removed from the dashboard.`)) {
        return;
      }
    }

    // Optimistic UI update
    if (newStatus === 'Lost') {
      setLeads(prev => prev.filter(l => l.id !== id));
      setSelectedLeadIds(prev => prev.filter(item => item !== id));
      if (selectedLead && selectedLead.id === id) {
        setSelectedLead(null);
      }
    } else {
      setLeads(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
      if (selectedLead && selectedLead.id === id) {
        setSelectedLead(prev => prev ? { ...prev, status: newStatus } : null);
      }
    }

    // Success animation on Closed (Won)
    if (newStatus === 'Closed') {
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 },
          colors: ['#10b981', '#059669', '#34d399', '#f59e0b', '#2563eb']
        });
      } catch (e) {
        console.error('Confetti error:', e);
      }
      showToast(`🎉 Lead #${id} marked as Closed (Won)! Notification logged.`, 'success');
    } else if (newStatus === 'Lost') {
      showToast(`Project #${id} marked as Lost & lead info purged.`, 'info');
    } else {
      showToast(`Lead #${id} status updated to '${newStatus}'.`, 'success');
    }

    try {
      const res = await fetch(`/api/leads/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.message || 'Failed to update status on server');
        fetchLeads(); // revert
      } else {
        fetchLeads();
      }
    } catch (err) {
      console.error('Status update error:', err);
      fetchLeads();
    }
  };

  // Single project deletion
  const handleDeleteLead = async (id: number) => {
    if (!confirm(`Are you sure you want to permanently delete lead #${id}?`)) return;

    setLeads(prev => prev.filter(l => l.id !== id));
    setSelectedLeadIds(prev => prev.filter(item => item !== id));
    try {
      const res = await fetch(`/api/leads/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert('Failed to delete lead from server');
        fetchLeads();
      } else {
        showToast(`Lead #${id} permanently deleted from database.`, 'info');
        const statsRes = await fetch('/api/stats');
        const statsData = await statsRes.json();
        if (statsData.success) setStats(statsData.stats);
      }
    } catch (err) {
      console.error('Delete lead error:', err);
      fetchLeads();
    }
  };

  // Bulk project deletion
  const handleBatchDelete = async () => {
    if (selectedLeadIds.length === 0) return;
    const count = selectedLeadIds.length;
    if (!confirm(`Are you sure you want to permanently delete ${count} selected project(s)?`)) return;

    setDeletingBulk(true);
    try {
      const res = await fetch('/api/leads/batch-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedLeadIds }),
      });
      const data = await res.json();
      if (data.success) {
        setSelectedLeadIds([]);
        showToast(`Successfully deleted ${count} selected lead(s).`, 'success');
        fetchLeads();
      } else {
        alert(data.message || 'Failed to perform bulk deletion');
      }
    } catch (err) {
      console.error('Batch delete error:', err);
    } finally {
      setDeletingBulk(false);
    }
  };

  // Clear all database projects
  const handleClearAllLeads = async () => {
    if (!confirm('DANGER: Are you sure you want to delete ALL projects in the database? This action cannot be undone.')) return;
    if (!confirm('Final Confirmation: Type "OK" mentally to proceed with wiping all lead database records.')) return;

    setDeletingBulk(true);
    try {
      const res = await fetch('/api/leads', { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setSelectedLeadIds([]);
        showToast('All lead records cleared from database.', 'info');
        fetchLeads();
      } else {
        alert(data.message || 'Failed to clear leads database');
      }
    } catch (err) {
      console.error('Clear all leads error:', err);
    } finally {
      setDeletingBulk(false);
    }
  };

  // Toggle selection for individual row
  const toggleSelectLead = (id: number) => {
    setSelectedLeadIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Filtered and sorted leads calculation
  const filteredLeads = useMemo(() => {
    let result = [...leads];

    // Search query filter
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(lead => {
        if (searchScope === 'name') return lead.name.toLowerCase().includes(q);
        if (searchScope === 'email') return lead.email.toLowerCase().includes(q);
        if (searchScope === 'message') return lead.message.toLowerCase().includes(q);
        
        // 'all'
        return (
          lead.name.toLowerCase().includes(q) ||
          lead.email.toLowerCase().includes(q) ||
          lead.message.toLowerCase().includes(q) ||
          lead.status.toLowerCase().includes(q) ||
          lead.budget.toLowerCase().includes(q) ||
          String(lead.id).includes(q)
        );
      });
    }

    // Status Category filter
    if (statusFilter !== 'All') {
      result = result.filter(lead => lead.status === statusFilter);
    }

    // Budget range filter
    if (budgetFilter !== 'All') {
      result = result.filter(lead => lead.budget === budgetFilter);
    }

    // Sort order
    result.sort((a, b) => {
      if (sortBy === 'newest') return b.id - a.id;
      if (sortBy === 'oldest') return a.id - b.id;
      if (sortBy === 'name_asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name_desc') return b.name.localeCompare(a.name);
      if (sortBy === 'budget_desc') {
        const parseBudgetVal = (bStr: string) => {
          if (bStr.includes('50,000+')) return 50000;
          if (bStr.includes('15,000')) return 15000;
          if (bStr.includes('5,000')) return 5000;
          return 1000;
        };
        return parseBudgetVal(b.budget) - parseBudgetVal(a.budget);
      }
      return b.id - a.id;
    });

    return result;
  }, [leads, searchQuery, searchScope, statusFilter, budgetFilter, sortBy]);

  // Select/Deselect All
  const isAllSelected = useMemo(() => {
    if (filteredLeads.length === 0) return false;
    return filteredLeads.every(lead => selectedLeadIds.includes(lead.id));
  }, [filteredLeads, selectedLeadIds]);

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(filteredLeads.map(l => l.id));
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (leads.length === 0) {
      alert('No leads available to export.');
      return;
    }

    const headers = ['ID', 'Name', 'Email', 'Budget Range', 'Status', 'Submitted At', 'Message'];
    const rows = filteredLeads.map(l => [
      l.id,
      `"${l.name.replace(/"/g, '""')}"`,
      `"${l.email.replace(/"/g, '""')}"`,
      `"${l.budget.replace(/"/g, '""')}"`,
      `"${l.status}"`,
      `"${new Date(l.createdAt).toLocaleString()}"`,
      `"${l.message.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `leads_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'New':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Contacted':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Closed':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Lost':
        return 'bg-rose-100 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto relative">
      {/* Toast Notification Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${
              toast.type === 'success' 
                ? 'bg-emerald-900 text-white border-emerald-700' 
                : toast.type === 'error'
                ? 'bg-rose-900 text-white border-rose-700'
                : 'bg-slate-900 text-white border-slate-700'
            }`}
          >
            {toast.type === 'success' && <Sparkles className="w-4 h-4 text-emerald-400" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400" />}
            {toast.type === 'info' && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
            <span>{toast.message}</span>
            <button 
              onClick={() => setToast(null)}
              className="ml-2 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm transition-colors duration-200">
        <div>
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Inbox className="w-4 h-4" />
            <span>Admin Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Lead Submissions Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
            Real-time pipeline overview, lead status tracking, email notification logs, and project deletion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={() => setIsEmailModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/80 hover:bg-blue-100 dark:hover:bg-blue-900/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold transition-colors shadow-sm cursor-pointer"
            id="admin-email-logs-btn"
          >
            <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Email Center & Logs</span>
          </button>

          <button
            onClick={fetchLeads}
            className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            title="Refresh database records"
            id="admin-refresh-btn"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
            id="admin-export-csv-btn"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          {leads.length > 0 && (
            <button
              onClick={handleClearAllLeads}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/80 text-xs font-bold transition-colors cursor-pointer"
              title="Delete all project entries"
              id="admin-clear-all-btn"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary Card Section with Key Metrics & Breakdown */}
      <MetricsSummarySection
        stats={stats}
        activeStatusFilter={statusFilter}
        onSelectStatusFilter={setStatusFilter}
      />

      {/* Floating Bulk Action Bar */}
      {selectedLeadIds.length > 0 && (
        <div className="bg-slate-900 text-white p-3.5 px-5 rounded-xl shadow-lg flex items-center justify-between gap-4 animate-fadeIn">
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="bg-blue-600 px-2.5 py-0.5 rounded-full text-[11px]">
              {selectedLeadIds.length} Selected
            </span>
            <span>Project entries selected for management</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleBatchDelete}
              disabled={deletingBulk}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              id="bulk-delete-btn"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{deletingBulk ? 'Deleting...' : `Delete Selected (${selectedLeadIds.length})`}</span>
            </button>

            <button
              onClick={() => setSelectedLeadIds([])}
              className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* Advanced Control Bar: Multi-field Search, Status Chips, Budget & Sorting */}
      <LeadFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchScope={searchScope}
        onSearchScopeChange={setSearchScope}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        budgetFilter={budgetFilter}
        onBudgetFilterChange={setBudgetFilter}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        stats={stats}
        totalFilteredCount={filteredLeads.length}
        totalUnfilteredCount={leads.length}
        onResetFilters={handleResetFilters}
      />

      {/* Main Leads Data Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm transition-colors duration-200">
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin mx-auto" />
            <p className="text-sm text-slate-500 dark:text-slate-400">Loading lead database records...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center space-y-3 px-4">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <p className="text-sm text-rose-600 dark:text-rose-400 font-medium">{error}</p>
            <button
              onClick={fetchLeads}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="py-20 text-center space-y-3 px-4">
            <Inbox className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Matching Leads Found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {searchQuery || statusFilter !== 'All' || budgetFilter !== 'All' || searchScope !== 'all'
                ? 'No inquiries match your current search query or active filter criteria.'
                : 'Your database is empty. Submit an inquiry on the public landing page to test lead capture!'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {(searchQuery || statusFilter !== 'All' || budgetFilter !== 'All' || searchScope !== 'all') && (
                <button
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Active Filters</span>
                </button>
              )}
              <button
                onClick={onNavigatePublic}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold cursor-pointer shadow-sm"
              >
                Go to Landing Page
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-400 dark:text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800 font-extrabold">
                <tr>
                  <th className="px-4 py-4 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 text-blue-600 rounded border-slate-300 dark:border-slate-700 focus:ring-blue-500 cursor-pointer"
                      title="Select / Deselect All"
                    />
                  </th>
                  <th className="px-6 py-4">Lead Info</th>
                  <th className="px-6 py-4">Budget</th>
                  <th className="px-6 py-4">Status Toggle</th>
                  <th className="px-6 py-4">Submitted At</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredLeads.map((lead) => {
                  const isSelected = selectedLeadIds.includes(lead.id);
                  return (
                    <tr 
                      key={lead.id}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group cursor-pointer ${
                        isSelected ? 'bg-blue-50/40 dark:bg-blue-950/30' : ''
                      }`}
                      onClick={() => setSelectedLead(lead)}
                    >
                      {/* Selection Checkbox */}
                      <td className="px-4 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectLead(lead.id)}
                          className="w-4 h-4 text-blue-600 rounded border-slate-300 dark:border-slate-700 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>

                      {/* Lead Info */}
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
                            <span>{lead.name}</span>
                            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">#{lead.id}</span>
                          </div>
                          <div className="text-slate-500 dark:text-slate-400 text-xs flex items-center gap-1">
                            <Mail className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                            <span>{lead.email}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 max-w-xs italic pt-0.5">
                            "{lead.message}"
                          </p>
                        </div>
                      </td>

                      {/* Budget */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                          {lead.budget}
                        </span>
                      </td>

                      {/* Status Toggle Dropdown */}
                      <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="relative inline-block">
                          <select
                            value={lead.status}
                            onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                            className={`px-3 py-1 rounded-full border text-[11px] font-extrabold uppercase focus:outline-none cursor-pointer ${getStatusBadge(lead.status)}`}
                            id={`status-select-${lead.id}`}
                          >
                            <option value="New" className="bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300">New</option>
                            <option value="Contacted" className="bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300">Contacted</option>
                            <option value="Closed" className="bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300">Closed (Won)</option>
                            <option value="Lost" className="bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300">Lost (Auto-Delete)</option>
                          </select>
                        </div>
                      </td>

                      {/* Timestamp */}
                      <td className="px-6 py-4 whitespace-nowrap text-slate-500 dark:text-slate-400 text-[11px]">
                        {new Date(lead.createdAt).toLocaleDateString()}
                        <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                          {new Date(lead.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedLead(lead)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                            title="View lead details"
                            id={`view-lead-${lead.id}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteLead(lead.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                            title="Delete project"
                            id={`delete-lead-${lead.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Lead Detail Modal */}
      <LeadDetailModal
        lead={selectedLead}
        onClose={() => setSelectedLead(null)}
        onStatusChange={handleStatusChange}
        onDelete={handleDeleteLead}
      />

      {/* Email Center Modal */}
      <EmailCenterModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
      />
    </div>
  );
};


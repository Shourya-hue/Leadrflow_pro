import React from 'react';
import { X, Mail, Calendar, DollarSign, Tag, Trash2, Check, Send, AlertCircle, XCircle } from 'lucide-react';
import { Lead, LeadStatus } from '../types';

interface LeadDetailModalProps {
  lead: Lead | null;
  onClose: () => void;
  onStatusChange: (id: number, status: LeadStatus) => void;
  onDelete: (id: number) => void;
}

const STATUS_OPTIONS: { status: LeadStatus; label: string; color: string }[] = [
  { status: 'New', label: 'New Lead', color: 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200' },
  { status: 'Contacted', label: 'Contacted', color: 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200' },
  { status: 'Closed', label: 'Closed (Won)', color: 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200' },
  { status: 'Lost', label: 'Lost (Auto-Delete)', color: 'bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-200' },
];

export const LeadDetailModal: React.FC<LeadDetailModalProps> = ({
  lead,
  onClose,
  onStatusChange,
  onDelete,
}) => {
  if (!lead) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
      <div 
        className="bg-white border border-slate-200 rounded-xl w-full max-w-xl p-6 sm:p-8 shadow-2xl relative space-y-6 text-slate-800 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold text-blue-600">Lead #{lead.id}</span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-400">
                {new Date(lead.createdAt).toLocaleString()}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900">{lead.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            id="modal-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lead Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1 mb-1">
              <Mail className="w-3.5 h-3.5 text-blue-600" /> Email Address
            </span>
            <a 
              href={`mailto:${lead.email}`}
              className="text-sm font-semibold text-blue-600 hover:underline break-all flex items-center gap-1.5"
            >
              {lead.email}
              <Send className="w-3 h-3 text-blue-600" />
            </a>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1 mb-1">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" /> Budget Range
            </span>
            <p className="text-sm font-bold text-slate-900">{lead.budget}</p>
          </div>
        </div>

        {/* Status Selector */}
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
            Change Lead Status (Setting to 'Lost' deletes lead info)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {STATUS_OPTIONS.map((opt) => {
              const isSelected = lead.status === opt.status;
              return (
                <button
                  key={opt.status}
                  onClick={() => {
                    if (opt.status === 'Lost') {
                      if (confirm(`Mark lead #${lead.id} (${lead.name}) as Lost? This will permanently delete the lead info from the database and remove it from the dashboard.`)) {
                        onStatusChange(lead.id, 'Lost');
                        onClose();
                      }
                    } else {
                      onStatusChange(lead.id, opt.status);
                    }
                  }}
                  className={`py-2 px-2.5 rounded-lg text-[11px] font-extrabold uppercase border transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : opt.status === 'Lost'
                        ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Message Content */}
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
            Project Message
          </label>
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
            {lead.message}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (confirm('Are you sure you want to delete this lead?')) {
                  onDelete(lead.id);
                  onClose();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
              id="modal-delete-btn"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Lead</span>
            </button>

            <button
              onClick={() => {
                if (confirm(`Mark project #${lead.id} (${lead.name}) as Lost and permanently remove from database?`)) {
                  onStatusChange(lead.id, 'Lost');
                  onClose();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 text-xs font-bold transition-colors cursor-pointer"
              id="modal-mark-lost-btn"
            >
              <XCircle className="w-3.5 h-3.5 text-rose-600" />
              <span>Mark Lost & Delete</span>
            </button>
          </div>

          <a
            href={`mailto:${lead.email}?subject=Response to your inquiry on LeadFlow Pro&body=Hi ${encodeURIComponent(lead.name)},%0A%0AThank you for reaching out regarding your project with budget ${encodeURIComponent(lead.budget)}...`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Email</span>
          </a>
        </div>
      </div>
    </div>
  );
};

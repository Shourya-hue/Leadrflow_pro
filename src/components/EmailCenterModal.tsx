import React, { useState, useEffect } from 'react';
import { Mail, Settings, Send, RefreshCw, X, CheckCircle2, ShieldAlert, Sparkles, Inbox } from 'lucide-react';
import { EmailLog, EmailSettings } from '../types';

interface EmailCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EmailCenterModal: React.FC<EmailCenterModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'logs' | 'settings' | 'test'>('logs');
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [settings, setSettings] = useState<EmailSettings>({
    adminEmail: 'admin@digitalheroesco.com',
    sendClientConfirmation: true,
    sendAdminNotification: true,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Test Email Form
  const [testForm, setTestForm] = useState({
    recipient: 'client@example.com',
    subject: 'Project Status Update Notification',
    body: 'Hi there,\n\nThis is a test notification email dispatched from LeadFlow Pro Email Engine.',
  });
  const [sendingTest, setSendingTest] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      fetchLogs();
      fetchSettings();
    }
  }, [isOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/emails/logs');
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs);
      }
    } catch (err) {
      console.error('Failed to fetch email logs', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/emails/settings');
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings(data.settings);
      }
    } catch (err) {
      console.error('Failed to fetch email settings', err);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/emails/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Email preferences updated successfully!');
      }
    } catch (err) {
      console.error('Error saving settings', err);
    } finally {
      setSaving(false);
    }
  };

  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingTest(true);
    try {
      const res = await fetch('/api/emails/send-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testForm),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Test notification email dispatched & logged!');
        fetchLogs();
        setActiveTab('logs');
      }
    } catch (err) {
      console.error('Error sending test email', err);
    } finally {
      setSendingTest(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div 
        className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl p-6 shadow-2xl relative space-y-6 text-slate-800 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Email Notifications & Logs</h2>
              <p className="text-xs text-slate-500">Automated project notification logs, dispatch settings, and test mailer.</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            id="email-modal-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-2.5 rounded-lg flex items-center gap-2 font-medium shrink-0 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Modal Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 shrink-0">
          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'logs'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            id="email-tab-logs"
          >
            <Inbox className="w-4 h-4" />
            <span>Dispatch Logs ({logs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            id="email-tab-settings"
          >
            <Settings className="w-4 h-4" />
            <span>Notification Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('test')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'test'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            id="email-tab-test"
          >
            <Send className="w-4 h-4" />
            <span>Send Test Notification</span>
          </button>
        </div>

        {/* Tab 1: Dispatch Logs */}
        {activeTab === 'logs' && (
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Real-time email dispatch records stored in SQLite:</span>
              <button
                onClick={fetchLogs}
                className="flex items-center gap-1 text-blue-600 hover:underline cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="py-12 text-center text-slate-400 text-xs">Loading email records...</div>
            ) : logs.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">No email notifications sent yet.</div>
            ) : (
              <div className="space-y-2.5">
                {logs.map((log) => (
                  <div key={log.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{log.recipient}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-blue-100 text-blue-700">
                          {log.eventType}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="font-semibold text-slate-800">{log.subject}</div>
                    <p className="text-slate-600 whitespace-pre-wrap text-[11px] bg-white p-2.5 rounded border border-slate-200 font-mono">
                      {log.body}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Notification Settings */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="space-y-4 flex-1 overflow-y-auto">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Administrator Notification Email
              </label>
              <input
                type="email"
                value={settings.adminEmail}
                onChange={(e) => setSettings({ ...settings, adminEmail: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-[11px] text-slate-400 mt-1">Receive immediate admin alerts when a new project lead is submitted or deleted.</p>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-200">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.sendClientConfirmation}
                  onChange={(e) => setSettings({ ...settings, sendClientConfirmation: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <span className="text-xs font-semibold text-slate-800">
                  Send instant email confirmation to client upon project submission
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.sendAdminNotification}
                  onChange={(e) => setSettings({ ...settings, sendAdminNotification: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <span className="text-xs font-semibold text-slate-800">
                  Send email alert to Admin on new lead inquiries and deletions
                </span>
              </label>
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Email Preferences'}
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Test Email */}
        {activeTab === 'test' && (
          <form onSubmit={handleSendTestEmail} className="space-y-4 flex-1 overflow-y-auto">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Recipient Email
              </label>
              <input
                type="email"
                value={testForm.recipient}
                onChange={(e) => setTestForm({ ...testForm, recipient: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Email Subject
              </label>
              <input
                type="text"
                value={testForm.subject}
                onChange={(e) => setTestForm({ ...testForm, subject: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Message Body
              </label>
              <textarea
                value={testForm.body}
                onChange={(e) => setTestForm({ ...testForm, body: e.target.value })}
                rows={4}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 resize-none outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={sendingTest}
                className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sendingTest ? 'Dispatching...' : 'Dispatch Test Email'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

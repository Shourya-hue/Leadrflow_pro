import React from 'react';
import { LeadForm } from './LeadForm';
import { ShieldCheck, Zap, Database, ArrowRight, CheckCircle, BarChart3, Users, Award, Star } from 'lucide-react';

interface LandingPageProps {
  onSuccessSubmitted?: () => void;
  onNavigateAdmin: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onSuccessSubmitted, onNavigateAdmin }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {/* Hero Section */}
      <section className="relative pt-10 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Copy & Value Proposition */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
              <Zap className="w-3.5 h-3.5 text-blue-600" />
              <span>Digital Heroes Training Task • High-Converting Lead System</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Accelerate your pipeline with <span className="text-blue-600">precision & speed.</span>
            </h1>

            <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Capture high-value project inquiries with our validated lead capture engine. Every entry is verified client-side & server-side, then stored securely in a real SQLite database.
            </p>

            {/* Feature Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 max-w-lg mx-auto lg:mx-0 text-left">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                <CheckCircle className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Client & Server Validation</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                <CheckCircle className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Real SQLite Database Engine</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                <CheckCircle className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Admin Lead Portal (/admin)</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                <CheckCircle className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Status Workflow: New / Contacted / Closed</span>
              </div>
            </div>

            {/* Admin Portal Link */}
            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <button
                onClick={onNavigateAdmin}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition-colors shadow-sm cursor-pointer"
              >
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>View Admin Lead Portal</span>
                <ArrowRight className="w-4 h-4 ml-1 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Right Column: Lead Form Card */}
          <div className="lg:col-span-5 w-full">
            <LeadForm onSuccessSubmitted={onSuccessSubmitted} />
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
              Engineered for Production End-to-End
            </h2>
            <p className="text-slate-500 text-sm">
              Built with full-stack Node/Express and SQLite for atomic persistence and instant query performance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Dual Validation</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Prevents invalid inputs client-side with instant feedback, and enforces strict server-side schema rules on every POST API request.
              </p>
            </div>

            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">SQLite Backend</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Powered by LibSQL SQLite database (`leads.db`), giving full ACID persistence, SQL search capabilities, and instant state updates.
              </p>
            </div>

            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Admin Lead Management</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Dedicated `/admin` view with live search, status toggles (New, Contacted, Closed), budget filtering, and CSV export capabilities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Banner */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto bg-white border border-slate-200 rounded-xl p-8 sm:p-10 shadow-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-blue-600 mb-1">100%</div>
              <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Database Persistence</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-1">&lt;10ms</div>
              <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">API Response Time</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-1">3 Statuses</div>
              <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">New / Contacted / Closed</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-blue-600 mb-1">1-Click</div>
              <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">CSV Data Export</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

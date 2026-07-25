import React from 'react';
import { ExternalLink, Zap, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="h-14 bg-white border-t border-slate-200 px-4 sm:px-8 flex items-center justify-between shrink-0 text-xs text-slate-500 mt-auto">
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded bg-blue-600 text-white flex items-center justify-center font-bold text-[10px]">
          L
        </div>
        <span>© {new Date().getFullYear()} LeadFlow Pro SaaS Inc. All rights reserved.</span>
      </div>
      <div className="font-medium text-slate-500">
        <a
          href="https://digitalheroesco.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-blue-600 underline underline-offset-4 decoration-slate-200 transition-colors inline-flex items-center gap-1 font-semibold"
          id="digital-heroes-credit-link"
        >
          Built for Digital Heroes Training Task
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </footer>
  );
};

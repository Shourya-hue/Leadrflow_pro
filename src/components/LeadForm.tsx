import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Loader2, Sparkles, DollarSign, User, Mail, MessageSquare } from 'lucide-react';
import { BudgetRange, FormErrors, LeadFormData } from '../types';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';

interface LeadFormProps {
  onSuccessSubmitted?: () => void;
}

const BUDGET_OPTIONS: BudgetRange[] = [
  '$1,000 - $5,000',
  '$5,000 - $15,000',
  '$15,000 - $50,000',
  '$50,000+'
];

export const LeadForm: React.FC<LeadFormProps> = ({ onSuccessSubmitted }) => {
  const [formData, setFormData] = useState<LeadFormData>({
    name: '',
    email: '',
    budget: '',
    message: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedLeadId, setSubmittedLeadId] = useState<number | null>(null);

  // Client-side field validation helper
  const validateField = (field: keyof LeadFormData, value: string): string | undefined => {
    switch (field) {
      case 'name':
        if (!value.trim()) return 'Full name is required.';
        if (value.trim().length < 2) return 'Name must be at least 2 characters.';
        if (value.trim().length > 100) return 'Name cannot exceed 100 characters.';
        return undefined;
      case 'email':
        if (!value.trim()) return 'Email address is required.';
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(value.trim())) return 'Please enter a valid email address.';
        return undefined;
      case 'budget':
        if (!value) return 'Please select your estimated budget range.';
        if (!BUDGET_OPTIONS.includes(value as BudgetRange)) return 'Invalid budget selection.';
        return undefined;
      case 'message':
        if (!value.trim()) return 'Project message is required.';
        if (value.trim().length < 10) return 'Message must be at least 10 characters long.';
        if (value.trim().length > 2000) return 'Message cannot exceed 2000 characters.';
        return undefined;
      default:
        return undefined;
    }
  };

  const handleBlur = (field: keyof LeadFormData) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateField(field, formData[field]);
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const handleChange = (field: keyof LeadFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      const error = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: error }));
    }
  };

  const validateAll = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;

    (Object.keys(formData) as Array<keyof LeadFormData>).forEach((field) => {
      const err = validateField(field, formData[field]);
      if (err) {
        newErrors[field] = err;
        isValid = false;
      }
    });

    setErrors(newErrors);
    setTouched({ name: true, email: true, budget: true, message: true });
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Client-Side Validation Check
    if (!validateAll()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      // 2. Server-Side Submission & Server Validation
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (result.errors) {
          // Display server-side field validation errors
          setErrors(result.errors);
        } else {
          setErrors({ general: result.message || 'Failed to submit form. Please try again.' });
        }
        setIsSubmitting(false);
        return;
      }

      // Success
      setIsSuccess(true);
      setSubmittedLeadId(result.lead?.id || null);
      setFormData({ name: '', email: '', budget: '', message: '' });
      setTouched({});
      
      // Fire celebratory confetti animation
      try {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#2563eb', '#10b981', '#f59e0b', '#3b82f6']
        });
      } catch (e) {
        console.error('Confetti error:', e);
      }

      if (onSuccessSubmitted) onSuccessSubmitted();
    } catch (err) {
      console.error('Submission error:', err);
      setErrors({ general: 'Network error. Please check your internet connection and try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setSubmittedLeadId(null);
    setFormData({ name: '', email: '', budget: '', message: '' });
    setErrors({});
    setTouched({});
  };

  if (isSuccess) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-md relative overflow-hidden"
      >
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
          className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-5 border border-emerald-200 shadow-sm"
        >
          <CheckCircle2 className="w-8 h-8 text-emerald-600" />
        </motion.div>
        <h3 className="text-2xl font-bold text-slate-900 mb-2">Ready to grow!</h3>
        <p className="text-slate-500 max-w-md mx-auto mb-6 text-sm leading-relaxed">
          Thank you for reaching out. Your project proposal has been received and logged in our lead database.
          {submittedLeadId && <span className="block mt-2 font-mono text-xs text-blue-600 font-semibold">Reference ID: #{submittedLeadId}</span>}
        </p>
        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-left mb-6 max-w-sm mx-auto text-xs text-slate-600 space-y-1.5 shadow-inner">
          <div className="flex justify-between"><span>Status:</span> <span className="text-emerald-700 font-bold uppercase">New Lead</span></div>
          <div className="flex justify-between"><span>Email Status:</span> <span className="text-blue-600 font-bold">Confirmation Dispatched</span></div>
          <div className="flex justify-between"><span>Validation:</span> <span className="text-slate-800 font-medium">Client & Server Verified</span></div>
          <div className="flex justify-between"><span>Storage:</span> <span className="text-slate-800 font-medium">SQLite DB</span></div>
        </div>
        <button
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-colors shadow-md shadow-blue-200 cursor-pointer"
          id="submit-another-btn"
        >
          <Sparkles className="w-4 h-4" />
          <span>Submit Another Proposal</span>
        </button>
      </motion.div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm relative">
      <div className="mb-6">
        <h3 className="text-2xl font-extrabold text-slate-900 mb-1">Ready to grow?</h3>
        <p className="text-slate-500 text-sm">
          Fill out the form below and our team will get back to you within 24 hours.
        </p>
      </div>

      {errors.general && (
        <div className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-rose-800">Submission Error</p>
            <p>{errors.general}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Name Field */}
        <div>
          <label htmlFor="lead-name" className="block text-xs font-semibold uppercase text-slate-400 mb-1">
            Full Name
          </label>
          <input
            id="lead-name"
            type="text"
            placeholder="John Doe"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            onBlur={() => handleBlur('name')}
            className={`w-full px-4 py-2 border rounded-lg text-sm text-slate-800 outline-none transition-colors ${
              errors.name
                ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                : 'border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
            }`}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.name}
            </p>
          )}
        </div>

        {/* Email Field */}
        <div>
          <label htmlFor="lead-email" className="block text-xs font-semibold uppercase text-slate-400 mb-1">
            Email Address
          </label>
          <input
            id="lead-email"
            type="email"
            placeholder="john@example.com"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            className={`w-full px-4 py-2 border rounded-lg text-sm text-slate-800 outline-none transition-colors ${
              errors.email
                ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                : 'border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
            }`}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.email}
            </p>
          )}
        </div>

        {/* Budget Range Dropdown */}
        <div>
          <label htmlFor="lead-budget" className="block text-xs font-semibold uppercase text-slate-400 mb-1">
            Budget Range
          </label>
          <select
            id="lead-budget"
            value={formData.budget}
            onChange={(e) => handleChange('budget', e.target.value)}
            onBlur={() => handleBlur('budget')}
            className={`w-full px-4 py-2 border rounded-lg text-sm text-slate-800 outline-none bg-slate-50 transition-colors ${
              errors.budget
                ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                : 'border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
            }`}
          >
            <option value="" disabled className="text-slate-400">Select budget range...</option>
            {BUDGET_OPTIONS.map((option) => (
              <option key={option} value={option} className="bg-white text-slate-800">
                {option}
              </option>
            ))}
          </select>
          {errors.budget && (
            <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.budget}
            </p>
          )}
        </div>

        {/* Message TextArea */}
        <div>
          <label htmlFor="lead-message" className="block text-xs font-semibold uppercase text-slate-400 mb-1">
            Message
          </label>
          <textarea
            id="lead-message"
            rows={4}
            placeholder="Tell us about your project requirements..."
            value={formData.message}
            onChange={(e) => handleChange('message', e.target.value)}
            onBlur={() => handleBlur('message')}
            className={`w-full px-4 py-2 border rounded-lg text-sm text-slate-800 resize-none outline-none transition-colors ${
              errors.message
                ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
                : 'border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
            }`}
          />
          {errors.message && (
            <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.message}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          id="submit-lead-btn"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors shadow-lg shadow-blue-200 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Submitting Proposal...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Submit Proposal</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

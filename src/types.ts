export type BudgetRange = 
  | '$1,000 - $5,000'
  | '$5,000 - $15,000'
  | '$15,000 - $50,000'
  | '$50,000+';

export type LeadStatus = 'New' | 'Contacted' | 'Closed' | 'Lost';

export interface Lead {
  id: number;
  name: string;
  email: string;
  budget: BudgetRange;
  message: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
}

export interface LeadFormData {
  name: string;
  email: string;
  budget: BudgetRange | '';
  message: string;
}

export interface FormErrors {
  name?: string;
  email?: string;
  budget?: string;
  message?: string;
  general?: string;
}

export interface LeadStats {
  total: number;
  newCount: number;
  contactedCount: number;
  closedCount: number;
  lostCount: number;
  estimatedPipelineValue: number;
}

export interface EmailLog {
  id: number;
  recipient: string;
  subject: string;
  body: string;
  eventType: 'NEW_LEAD' | 'STATUS_UPDATE' | 'PROJECT_DELETED' | 'ADMIN_ALERT';
  status: 'SENT' | 'SIMULATED';
  createdAt: string;
}

export interface EmailSettings {
  adminEmail: string;
  sendClientConfirmation: boolean;
  sendAdminNotification: boolean;
}

import { createClient } from "@libsql/client";
import path from "path";
import fs from "fs";
import { Lead, LeadFormData, LeadStatus, EmailLog, EmailSettings } from "./types";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = createClient({
  url: `file:${path.join(dataDir, "leads.db")}`,
});

export async function initDb() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      budget TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS email_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipient TEXT NOT NULL,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      event_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'SENT',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS email_settings (
      id INTEGER PRIMARY KEY DEFAULT 1,
      admin_email TEXT NOT NULL,
      send_client_confirmation INTEGER NOT NULL DEFAULT 1,
      send_admin_notification INTEGER NOT NULL DEFAULT 1
    );
  `);

  // Seed default email settings if empty
  const settingsResult = await db.execute("SELECT COUNT(*) as count FROM email_settings");
  if (Number(settingsResult.rows[0].count) === 0) {
    await db.execute({
      sql: `INSERT INTO email_settings (id, admin_email, send_client_confirmation, send_admin_notification) VALUES (1, ?, 1, 1)`,
      args: ["admin@digitalheroesco.com"]
    });
  }

  // Check if leads table is empty
  const countResult = await db.execute("SELECT COUNT(*) as count FROM leads");
  const count = Number(countResult.rows[0].count);

  if (count === 0) {
    // Seed initial leads
    const seedLeads = [
      {
        name: "Alex Rivera",
        email: "alex.rivera@innovate.co",
        budget: "$15,000 - $50,000",
        message: "Looking for full-stack web application development for our SaaS startup relaunch.",
        status: "New",
      },
      {
        name: "Sarah Chen",
        email: "sarah@apexdesign.io",
        budget: "$50,000+",
        message: "We need an enterprise lead generation funnel and automated workflow integration.",
        status: "Contacted",
      },
      {
        name: "Marcus Vance",
        email: "marcus@vancetech.com",
        budget: "$5,000 - $15,000",
        message: "Interested in custom landing page redesign and lead capture system with CRM sync.",
        status: "Closed",
      }
    ];

    for (const lead of seedLeads) {
      await db.execute({
        sql: `INSERT INTO leads (name, email, budget, message, status) VALUES (?, ?, ?, ?, ?)`,
        args: [lead.name, lead.email, lead.budget, lead.message, lead.status]
      });
    }

    // Seed sample email log
    await db.execute({
      sql: `INSERT INTO email_logs (recipient, subject, body, event_type, status) VALUES (?, ?, ?, ?, ?)`,
      args: [
        "alex.rivera@innovate.co",
        "Project Proposal Received - LeadFlow Pro",
        "Hi Alex, thank you for submitting your project inquiry. Our team will review your proposal shortly.",
        "NEW_LEAD",
        "SENT"
      ]
    });
  }
}

export async function getAllLeads(search?: string, statusFilter?: string): Promise<Lead[]> {
  let query = "SELECT id, name, email, budget, message, status, created_at, updated_at FROM leads";
  const conditions: string[] = [];
  const args: (string | number)[] = [];

  if (statusFilter && statusFilter !== "All") {
    conditions.push("status = ?");
    args.push(statusFilter);
  }

  if (search && search.trim() !== "") {
    conditions.push("(name LIKE ? OR email LIKE ? OR message LIKE ? OR budget LIKE ?)");
    const searchTerm = `%${search.trim()}%`;
    args.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }

  query += " ORDER BY id DESC";

  const result = await db.execute({ sql: query, args });

  return result.rows.map(row => ({
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    budget: String(row.budget) as any,
    message: String(row.message),
    status: String(row.status) as LeadStatus,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  }));
}

export async function createLead(data: LeadFormData): Promise<Lead> {
  const result = await db.execute({
    sql: `INSERT INTO leads (name, email, budget, message, status) VALUES (?, ?, ?, ?, 'New')`,
    args: [data.name.trim(), data.email.trim().toLowerCase(), data.budget, data.message.trim()]
  });

  const id = Number(result.lastInsertRowid);
  const leadResult = await db.execute({
    sql: "SELECT id, name, email, budget, message, status, created_at, updated_at FROM leads WHERE id = ?",
    args: [id]
  });

  const row = leadResult.rows[0];
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    budget: String(row.budget) as any,
    message: String(row.message),
    status: String(row.status) as LeadStatus,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function getLeadById(id: number): Promise<Lead | null> {
  const result = await db.execute({
    sql: "SELECT id, name, email, budget, message, status, created_at, updated_at FROM leads WHERE id = ?",
    args: [id]
  });

  if (result.rows.length === 0) return null;

  const row = result.rows[0];
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    budget: String(row.budget) as any,
    message: String(row.message),
    status: String(row.status) as LeadStatus,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function updateLeadStatus(id: number, status: LeadStatus): Promise<Lead | null> {
  await db.execute({
    sql: `UPDATE leads SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    args: [status, id]
  });

  const result = await db.execute({
    sql: "SELECT id, name, email, budget, message, status, created_at, updated_at FROM leads WHERE id = ?",
    args: [id]
  });

  if (result.rows.length === 0) return null;

  const row = result.rows[0];
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    budget: String(row.budget) as any,
    message: String(row.message),
    status: String(row.status) as LeadStatus,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function deleteLead(id: number): Promise<boolean> {
  const result = await db.execute({
    sql: "DELETE FROM leads WHERE id = ?",
    args: [id]
  });
  return (result.rowsAffected || 0) > 0;
}

export async function deleteMultipleLeads(ids: number[]): Promise<number> {
  if (ids.length === 0) return 0;
  const placeholders = ids.map(() => "?").join(",");
  const result = await db.execute({
    sql: `DELETE FROM leads WHERE id IN (${placeholders})`,
    args: ids
  });
  return result.rowsAffected || 0;
}

export async function deleteAllLeads(): Promise<number> {
  const result = await db.execute("DELETE FROM leads");
  return result.rowsAffected || 0;
}

export async function logEmail(
  recipient: string,
  subject: string,
  body: string,
  eventType: 'NEW_LEAD' | 'STATUS_UPDATE' | 'PROJECT_DELETED' | 'ADMIN_ALERT'
): Promise<EmailLog> {
  const result = await db.execute({
    sql: `INSERT INTO email_logs (recipient, subject, body, event_type, status) VALUES (?, ?, ?, ?, 'SENT')`,
    args: [recipient, subject, body, eventType]
  });

  const id = Number(result.lastInsertRowid);
  const logResult = await db.execute({
    sql: "SELECT id, recipient, subject, body, event_type, status, created_at FROM email_logs WHERE id = ?",
    args: [id]
  });

  const row = logResult.rows[0];
  return {
    id: Number(row.id),
    recipient: String(row.recipient),
    subject: String(row.subject),
    body: String(row.body),
    eventType: String(row.event_type) as any,
    status: String(row.status) as any,
    createdAt: String(row.created_at)
  };
}

export async function getEmailLogs(): Promise<EmailLog[]> {
  const result = await db.execute("SELECT id, recipient, subject, body, event_type, status, created_at FROM email_logs ORDER BY id DESC LIMIT 100");
  return result.rows.map(row => ({
    id: Number(row.id),
    recipient: String(row.recipient),
    subject: String(row.subject),
    body: String(row.body),
    eventType: String(row.event_type) as any,
    status: String(row.status) as any,
    createdAt: String(row.created_at)
  }));
}

export async function getEmailSettings(): Promise<EmailSettings> {
  const result = await db.execute("SELECT admin_email, send_client_confirmation, send_admin_notification FROM email_settings WHERE id = 1");
  if (result.rows.length === 0) {
    return {
      adminEmail: "admin@digitalheroesco.com",
      sendClientConfirmation: true,
      sendAdminNotification: true
    };
  }
  const row = result.rows[0];
  return {
    adminEmail: String(row.admin_email),
    sendClientConfirmation: Boolean(row.send_client_confirmation),
    sendAdminNotification: Boolean(row.send_admin_notification)
  };
}

export async function updateEmailSettings(settings: EmailSettings): Promise<EmailSettings> {
  await db.execute({
    sql: `UPDATE email_settings SET admin_email = ?, send_client_confirmation = ?, send_admin_notification = ? WHERE id = 1`,
    args: [settings.adminEmail, settings.sendClientConfirmation ? 1 : 0, settings.sendAdminNotification ? 1 : 0]
  });
  return settings;
}


import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { 
  initDb, 
  getAllLeads, 
  getLeadById,
  createLead, 
  updateLeadStatus, 
  deleteLead,
  deleteMultipleLeads,
  deleteAllLeads,
  logEmail,
  getEmailLogs,
  getEmailSettings,
  updateEmailSettings
} from "./src/db";
import { LeadStatus } from "./src/types";

const PORT = 3000;
const HOST = "0.0.0.0";

const ALLOWED_BUDGETS = [
  "$1,000 - $5,000",
  "$5,000 - $15,000",
  "$15,000 - $50,000",
  "$50,000+"
];

const VALID_STATUSES: LeadStatus[] = ["New", "Contacted", "Closed", "Lost"];

async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize SQLite database
  await initDb();

  // --- API ROUTES ---

  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // GET /api/leads - list all leads with optional search & status filter
  app.get("/api/leads", async (req: Request, res: Response) => {
    try {
      const search = req.query.search as string | undefined;
      const status = req.query.status as string | undefined;
      const leads = await getAllLeads(search, status);
      res.json({ success: true, leads });
    } catch (err: any) {
      console.error("Error fetching leads:", err);
      res.status(500).json({ success: false, message: "Failed to fetch leads" });
    }
  });

  // POST /api/leads - Create lead with strict server-side validation & trigger email notifications
  app.post("/api/leads", async (req: Request, res: Response) => {
    try {
      const { name, email, budget, message } = req.body || {};
      const errors: Record<string, string> = {};

      // Server-side Validation
      if (!name || typeof name !== "string" || name.trim().length < 2) {
        errors.name = "Full name must be at least 2 characters.";
      } else if (name.trim().length > 100) {
        errors.name = "Full name cannot exceed 100 characters.";
      }

      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!email || typeof email !== "string" || !emailRegex.test(email.trim())) {
        errors.email = "Please provide a valid email address.";
      }

      if (!budget || !ALLOWED_BUDGETS.includes(budget)) {
        errors.budget = "Please select a valid budget range.";
      }

      if (!message || typeof message !== "string" || message.trim().length < 10) {
        errors.message = "Message must be at least 10 characters long.";
      } else if (message.trim().length > 2000) {
        errors.message = "Message cannot exceed 2000 characters.";
      }

      if (Object.keys(errors).length > 0) {
        return res.status(400).json({
          success: false,
          errors,
          message: "Server-side validation failed. Please correct input fields."
        });
      }

      // Create Lead
      const newLead = await createLead({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        budget,
        message: message.trim()
      });

      // Trigger Email Notifications
      const settings = await getEmailSettings();

      if (settings.sendClientConfirmation) {
        await logEmail(
          newLead.email,
          `Inquiry Confirmation - Project #${newLead.id}`,
          `Hi ${newLead.name},\n\nThank you for reaching out to LeadFlow Pro! We have received your project proposal with budget range ${newLead.budget}.\n\nOur strategy team will review your requirements and follow up within 24 business hours.\n\nBest regards,\nThe LeadFlow Team`,
          "NEW_LEAD"
        );
      }

      if (settings.sendAdminNotification && settings.adminEmail) {
        await logEmail(
          settings.adminEmail,
          `🚨 New Lead Alert: ${newLead.name} (${newLead.budget})`,
          `New project inquiry submitted by ${newLead.name} (${newLead.email}).\nBudget: ${newLead.budget}\nMessage: "${newLead.message}"`,
          "ADMIN_ALERT"
        );
      }

      return res.status(201).json({
        success: true,
        lead: newLead,
        message: "Lead submission received successfully! Notification emails sent."
      });
    } catch (err: any) {
      console.error("Error creating lead:", err);
      return res.status(500).json({ success: false, message: "Server error saving submission" });
    }
  });

  // PATCH /api/leads/:id/status - Update lead status & notify via email (Auto-deletes if set to 'Lost')
  app.patch("/api/leads/:id/status", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ success: false, message: "Invalid lead ID" });
      }

      const { status } = req.body;
      if (!status || !VALID_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid status value" });
      }

      // If status is set to 'Lost', purge the project lead info from database immediately
      if (status === "Lost") {
        const existingLead = await getLeadById(id);
        const deleted = await deleteLead(id);

        if (!deleted && !existingLead) {
          return res.status(404).json({ success: false, message: "Lead project not found" });
        }

        const settings = await getEmailSettings();
        if (settings.adminEmail) {
          await logEmail(
            settings.adminEmail,
            `Project Marked as Lost & Lead Data Purged: #${id}`,
            `Project #${id} (${existingLead?.name || 'Lead'}) was marked as LOST. All associated lead information has been permanently removed from the SQLite database.`,
            "PROJECT_DELETED"
          );
        }

        return res.json({ 
          success: true, 
          deleted: true, 
          leadId: id, 
          message: `Project #${id} was marked as Lost and permanently removed from database.` 
        });
      }

      const updatedLead = await updateLeadStatus(id, status);
      if (!updatedLead) {
        return res.status(404).json({ success: false, message: "Lead not found" });
      }

      // Log email notification for status change
      await logEmail(
        updatedLead.email,
        `Project Status Updated: #${updatedLead.id} is now ${status}`,
        `Hi ${updatedLead.name},\n\nYour project proposal status has been updated to "${status}".\n\nIf you have any questions, reply directly to this email.`,
        "STATUS_UPDATE"
      );

      return res.json({ success: true, lead: updatedLead });
    } catch (err: any) {
      console.error("Error updating lead status:", err);
      return res.status(500).json({ success: false, message: "Failed to update lead status" });
    }
  });

  // DELETE /api/leads/:id - Remove single lead
  app.delete("/api/leads/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ success: false, message: "Invalid lead ID" });
      }

      const deleted = await deleteLead(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Lead not found" });
      }

      // Log email alert for lead deletion
      const settings = await getEmailSettings();
      if (settings.adminEmail) {
        await logEmail(
          settings.adminEmail,
          `Project Deleted: Lead #${id}`,
          `Lead record #${id} was permanently deleted from the database by an administrator.`,
          "PROJECT_DELETED"
        );
      }

      return res.json({ success: true, message: `Lead #${id} deleted successfully` });
    } catch (err: any) {
      console.error("Error deleting lead:", err);
      return res.status(500).json({ success: false, message: "Failed to delete lead" });
    }
  });

  // POST /api/leads/batch-delete - Bulk delete selected leads
  app.post("/api/leads/batch-delete", async (req: Request, res: Response) => {
    try {
      const { ids } = req.body || {};
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ success: false, message: "No valid lead IDs provided for deletion" });
      }

      const numIds = ids.map((id: any) => Number(id)).filter((id: number) => !isNaN(id));
      const deletedCount = await deleteMultipleLeads(numIds);

      const settings = await getEmailSettings();
      if (settings.adminEmail) {
        await logEmail(
          settings.adminEmail,
          `Bulk Project Deletion Alert: ${deletedCount} leads removed`,
          `Administrator bulk deleted ${deletedCount} lead projects (IDs: ${numIds.join(", ")}).`,
          "PROJECT_DELETED"
        );
      }

      return res.json({ success: true, deletedCount, message: `Successfully deleted ${deletedCount} project(s)` });
    } catch (err: any) {
      console.error("Error batch deleting leads:", err);
      return res.status(500).json({ success: false, message: "Failed to perform bulk deletion" });
    }
  });

  // DELETE /api/leads - Delete ALL leads (Clear database)
  app.delete("/api/leads", async (_req: Request, res: Response) => {
    try {
      const count = await deleteAllLeads();

      const settings = await getEmailSettings();
      if (settings.adminEmail) {
        await logEmail(
          settings.adminEmail,
          `DATABASE CLEARED: ${count} lead projects removed`,
          `All ${count} lead records were cleared from the system database by admin action.`,
          "PROJECT_DELETED"
        );
      }

      return res.json({ success: true, count, message: "All lead projects cleared successfully" });
    } catch (err: any) {
      console.error("Error clearing all leads:", err);
      return res.status(500).json({ success: false, message: "Failed to clear leads database" });
    }
  });

  // GET /api/emails/logs - Retrieve sent email notification logs
  app.get("/api/emails/logs", async (_req: Request, res: Response) => {
    try {
      const logs = await getEmailLogs();
      res.json({ success: true, logs });
    } catch (err: any) {
      console.error("Error fetching email logs:", err);
      res.status(500).json({ success: false, message: "Failed to fetch email logs" });
    }
  });

  // GET /api/emails/settings - Get email notification settings
  app.get("/api/emails/settings", async (_req: Request, res: Response) => {
    try {
      const settings = await getEmailSettings();
      res.json({ success: true, settings });
    } catch (err: any) {
      console.error("Error fetching email settings:", err);
      res.status(500).json({ success: false, message: "Failed to fetch email settings" });
    }
  });

  // POST /api/emails/settings - Update email notification settings
  app.post("/api/emails/settings", async (req: Request, res: Response) => {
    try {
      const { adminEmail, sendClientConfirmation, sendAdminNotification } = req.body || {};
      if (!adminEmail || typeof adminEmail !== "string") {
        return res.status(400).json({ success: false, message: "Admin email address is required" });
      }

      const updated = await updateEmailSettings({
        adminEmail: adminEmail.trim(),
        sendClientConfirmation: Boolean(sendClientConfirmation),
        sendAdminNotification: Boolean(sendAdminNotification)
      });

      res.json({ success: true, settings: updated, message: "Email notification preferences saved!" });
    } catch (err: any) {
      console.error("Error updating email settings:", err);
      res.status(500).json({ success: false, message: "Failed to save email settings" });
    }
  });

  // POST /api/emails/send-test - Send a test email notification
  app.post("/api/emails/send-test", async (req: Request, res: Response) => {
    try {
      const { recipient, subject, body } = req.body || {};
      if (!recipient || !subject || !body) {
        return res.status(400).json({ success: false, message: "Recipient, subject, and body are required" });
      }

      const log = await logEmail(recipient.trim(), subject.trim(), body.trim(), "ADMIN_ALERT");
      res.json({ success: true, emailLog: log, message: "Test notification dispatch logged successfully!" });
    } catch (err: any) {
      console.error("Error sending test email:", err);
      res.status(500).json({ success: false, message: "Failed to send test email" });
    }
  });

  // GET /api/stats - High-level pipeline stats
  app.get("/api/stats", async (_req: Request, res: Response) => {
    try {
      const allLeads = await getAllLeads();
      const total = allLeads.length;
      const newCount = allLeads.filter(l => l.status === "New").length;
      const contactedCount = allLeads.filter(l => l.status === "Contacted").length;
      const closedCount = allLeads.filter(l => l.status === "Closed").length;
      const lostCount = allLeads.filter(l => l.status === "Lost").length;

      // Estimate pipeline value
      const valueMap: Record<string, number> = {
        "$1,000 - $5,000": 3000,
        "$5,000 - $15,000": 10000,
        "$15,000 - $50,000": 32500,
        "$50,000+": 75000,
      };

      const estimatedPipelineValue = allLeads.reduce((acc, lead) => {
        return acc + (valueMap[lead.budget] || 5000);
      }, 0);

      res.json({
        success: true,
        stats: {
          total,
          newCount,
          contactedCount,
          closedCount,
          lostCount,
          estimatedPipelineValue
        }
      });
    } catch (err: any) {
      console.error("Error fetching stats:", err);
      res.status(500).json({ success: false, message: "Failed to load stats" });
    }
  });

  // Handle SPA client routing fallback for /admin and other frontend paths
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`🚀 Server running on http://${HOST}:${PORT}`);
  });
}

startServer();


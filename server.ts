import express from "express";
import type { Request, Response } from "express";
import { createServer } from "node:http";
import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { db, initDatabase } from "./src/db.ts";

dotenv.config();

initDatabase();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", database: "sqlite" });
});

// Aggregated dashboard snapshot
app.get("/api/dashboard", (_req: Request, res: Response) => {
  const profile = db.prepare("SELECT * FROM patient_profile WHERE id = 1").get();
  const doctors = db.prepare("SELECT * FROM doctors ORDER BY id ASC").all();
  const medicines = db.prepare("SELECT * FROM medicines ORDER BY schedule_time ASC, id ASC").all();
  const appointments = db.prepare("SELECT * FROM appointments ORDER BY appointment_date ASC, id DESC").all();
  const records = db.prepare("SELECT * FROM health_records ORDER BY record_date DESC, id DESC").all();
  const consultations = db.prepare("SELECT * FROM consultations ORDER BY id DESC").all();
  const emergencyContacts = db.prepare("SELECT * FROM emergency_contacts ORDER BY is_primary DESC, id ASC").all();
  const aiMessages = db.prepare("SELECT * FROM ai_messages ORDER BY id ASC LIMIT 50").all();
  const symptomChecks = db.prepare("SELECT * FROM symptom_checks ORDER BY id DESC LIMIT 10").all();

  res.json({
    profile,
    doctors,
    medicines,
    appointments,
    records,
    consultations,
    emergencyContacts,
    aiMessages,
    symptomChecks,
  });
});

// 1. AI Health Assistant (Gemini)
app.post("/api/ai/chat", async (req: Request, res: Response) => {
  try {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const topic = typeof req.body?.topic === "string" ? req.body.topic.trim() : "General Health";

    if (!message) {
      res.status(400).json({ error: "Please enter a health question or concern." });
      return;
    }

    const now = new Date().toISOString();
    db.prepare("INSERT INTO ai_messages (role, content, topic, created_at) VALUES (?, ?, ?, ?)").run(
      "user",
      message,
      topic,
      now
    );

    const recentMessages = db
      .prepare("SELECT role, content FROM ai_messages ORDER BY id DESC LIMIT 10")
      .all() as Array<{ role: string; content: string }>;
    const historyTranscript = recentMessages
      .reverse()
      .map((m) => `${m.role === "user" ? "Patient" : "Assistant"}: ${m.content}`)
      .join("\n\n");

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Conversation context:\n${historyTranscript}\n\nRespond to the patient's latest message clearly and empathetically.`,
      config: {
        systemInstruction:
          "You are a calm, trustworthy AI Health Assistant inside a clinical patient portal. Provide clear, evidence-based general health education, preventive wellness guidance, and practical questions the patient can ask their doctor. NEVER diagnose conditions, prescribe medications, or instruct stopping prescribed treatments. Keep responses structured with short paragraphs or concise bullet points (under 220 words), and include a brief reminder when appropriate to consult a licensed healthcare provider or seek urgent care for red-flag symptoms.",
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      res.status(502).json({ error: "The AI assistant returned an empty response. Please try again." });
      return;
    }

    const replyTime = new Date().toISOString();
    const inserted = db
      .prepare("INSERT INTO ai_messages (role, content, topic, created_at) VALUES (?, ?, ?, ?)")
      .run("assistant", reply, topic, replyTime);

    res.json({
      userMessage: { role: "user", content: message, topic, created_at: now },
      assistantMessage: {
        id: Number(inserted.lastInsertRowid),
        role: "assistant",
        content: reply,
        topic,
        created_at: replyTime,
      },
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Failed to generate health guidance.";
    console.error("AI Chat Error:", err);
    res.status(500).json({ error: errMsg });
  }
});

app.delete("/api/ai/chat", (_req: Request, res: Response) => {
  db.prepare("DELETE FROM ai_messages").run();
  const now = new Date().toISOString();
  db.prepare("INSERT INTO ai_messages (role, content, topic, created_at) VALUES (?, ?, ?, ?)").run(
    "assistant",
    "Conversation cleared. Ask any general health or wellness question whenever you are ready. Note: Information here is educational and does not constitute medical diagnosis.",
    "Welcome",
    now
  );
  const aiMessages = db.prepare("SELECT * FROM ai_messages ORDER BY id ASC").all();
  res.json({ aiMessages });
});

// 2. Symptom Information (Non-diagnostic structured Gemini guidance)
app.post("/api/ai/symptoms", async (req: Request, res: Response) => {
  try {
    const symptoms = typeof req.body?.symptoms === "string" ? req.body.symptoms.trim() : "";
    const duration = typeof req.body?.duration === "string" ? req.body.duration.trim() : "1-2 days";
    const severity = typeof req.body?.severity === "string" ? req.body.severity.trim() : "Mild";

    if (!symptoms) {
      res.status(400).json({ error: "Please select or describe at least one symptom." });
      return;
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Patient-reported symptoms: ${symptoms}\nDuration: ${duration}\nReported severity: ${severity}\n\nProvide educational, non-diagnostic symptom information.`,
      config: {
        systemInstruction:
          "You are a clinical health information guide. Never diagnose diseases or claim certainty about a cause. Provide calm, objective general guidance: (1) an educational overview of what these symptoms commonly relate to in general medicine without diagnosing, (2) safe general self-care and hydration/rest measures, (3) clear red-flag signs that warrant urgent or emergency medical care, and (4) which type of healthcare specialist is typically appropriate to consult.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            careLevel: {
              type: Type.STRING,
              description: "Suggested general care tier: Self-Care & Monitor, Routine Clinic Visit, Prompt Medical Evaluation, or Seek Urgent/Emergency Care.",
            },
            overview: {
              type: Type.STRING,
              description: "2-3 sentence non-diagnostic educational overview.",
            },
            commonFactors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 common, non-diagnostic factors doctors consider for these symptoms.",
            },
            selfCareTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 safe, general supportive care measures.",
            },
            warningSigns: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 red-flag symptoms requiring immediate medical attention.",
            },
            recommendedSpecialty: {
              type: Type.STRING,
              description: "Type of healthcare professional to consult (e.g., Primary Care / Internal Medicine).",
            },
            disclaimer: {
              type: Type.STRING,
              description: "Short educational-only medical disclaimer.",
            },
          },
          required: [
            "careLevel",
            "overview",
            "commonFactors",
            "selfCareTips",
            "warningSigns",
            "recommendedSpecialty",
            "disclaimer",
          ],
        },
      },
    });

    const jsonText = (response.text ?? "{}").trim();
    const guidance = JSON.parse(jsonText);
    const now = new Date().toISOString();

    const inserted = db
      .prepare("INSERT INTO symptom_checks (symptoms_text, duration, severity, guidance_json, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(symptoms, duration, severity, JSON.stringify(guidance), now);

    res.json({
      id: Number(inserted.lastInsertRowid),
      symptoms_text: symptoms,
      duration,
      severity,
      guidance,
      created_at: now,
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Failed to analyze symptom information.";
    console.error("Symptom Info Error:", err);
    res.status(500).json({ error: errMsg });
  }
});

// 3. Medicine Reminders
app.post("/api/medicines", (req: Request, res: Response) => {
  const { name, dosage, frequency, schedule_time, prescribed_by, instructions } = req.body ?? {};
  if (!name || !dosage || !schedule_time) {
    res.status(400).json({ error: "Medicine name, dosage, and reminder time are required." });
    return;
  }
  const now = new Date().toISOString();
  const info = db
    .prepare(`
      INSERT INTO medicines (name, dosage, frequency, schedule_time, prescribed_by, instructions, active, taken_today, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, 0, ?)
    `)
    .run(
      String(name).trim(),
      String(dosage).trim(),
      String(frequency || "Once daily").trim(),
      String(schedule_time).trim(),
      String(prescribed_by || "Primary Physician").trim(),
      String(instructions || "Follow prescriber instructions.").trim(),
      now
    );

  const created = db.prepare("SELECT * FROM medicines WHERE id = ?").get(Number(info.lastInsertRowid));
  res.status(201).json(created);
});

app.patch("/api/medicines/:id/toggle-dose", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare("SELECT * FROM medicines WHERE id = ?").get(id) as { taken_today: number } | undefined;
  if (!existing) {
    res.status(404).json({ error: "Medicine reminder not found." });
    return;
  }
  const nextTaken = existing.taken_today ? 0 : 1;
  const lastTakenAt = nextTaken ? new Date().toISOString() : null;
  db.prepare("UPDATE medicines SET taken_today = ?, last_taken_at = ? WHERE id = ?").run(nextTaken, lastTakenAt, id);
  const updated = db.prepare("SELECT * FROM medicines WHERE id = ?").get(id);
  res.json(updated);
});

app.patch("/api/medicines/:id/toggle-active", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare("SELECT * FROM medicines WHERE id = ?").get(id) as { active: number } | undefined;
  if (!existing) {
    res.status(404).json({ error: "Medicine reminder not found." });
    return;
  }
  db.prepare("UPDATE medicines SET active = ? WHERE id = ?").run(existing.active ? 0 : 1, id);
  const updated = db.prepare("SELECT * FROM medicines WHERE id = ?").get(id);
  res.json(updated);
});

app.delete("/api/medicines/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  db.prepare("DELETE FROM medicines WHERE id = ?").run(id);
  res.json({ deleted: id });
});

// 4. Health Records & Patient Profile
app.put("/api/profile", (req: Request, res: Response) => {
  const {
    full_name,
    date_of_birth,
    blood_type,
    height_cm,
    weight_kg,
    allergies,
    chronic_conditions,
    primary_physician,
    insurance_provider,
    member_id,
  } = req.body ?? {};

  if (!full_name || !date_of_birth || !blood_type) {
    res.status(400).json({ error: "Full name, date of birth, and blood type are required." });
    return;
  }

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE patient_profile
    SET full_name = ?, date_of_birth = ?, blood_type = ?, height_cm = ?, weight_kg = ?,
        allergies = ?, chronic_conditions = ?, primary_physician = ?, insurance_provider = ?, member_id = ?, updated_at = ?
    WHERE id = 1
  `).run(
    String(full_name).trim(),
    String(date_of_birth).trim(),
    String(blood_type).trim(),
    Number(height_cm) || 170,
    Number(weight_kg) || 70,
    String(allergies || "None reported").trim(),
    String(chronic_conditions || "None reported").trim(),
    String(primary_physician || "Dr. Evelyn Chen, MD").trim(),
    String(insurance_provider || "").trim(),
    String(member_id || "").trim(),
    now
  );

  const updated = db.prepare("SELECT * FROM patient_profile WHERE id = 1").get();
  res.json(updated);
});

app.post("/api/records", (req: Request, res: Response) => {
  const { record_date, category, title, provider, summary, vitals_bp, vitals_hr } = req.body ?? {};
  if (!record_date || !category || !title || !summary) {
    res.status(400).json({ error: "Date, category, title, and clinical summary are required." });
    return;
  }
  const now = new Date().toISOString();
  const info = db
    .prepare(`
      INSERT INTO health_records (record_date, category, title, provider, summary, vitals_bp, vitals_hr, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      String(record_date).trim(),
      String(category).trim(),
      String(title).trim(),
      String(provider || "Patient Entry").trim(),
      String(summary).trim(),
      String(vitals_bp || "").trim(),
      vitals_hr ? Number(vitals_hr) : null,
      now
    );

  const created = db.prepare("SELECT * FROM health_records WHERE id = ?").get(Number(info.lastInsertRowid));
  res.status(201).json(created);
});

app.delete("/api/records/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  db.prepare("DELETE FROM health_records WHERE id = ?").run(id);
  res.json({ deleted: id });
});

// 5. Doctor Consultation Inquiries
app.post("/api/consultations", (req: Request, res: Response) => {
  const { doctor_id, subject, message, preferred_channel } = req.body ?? {};
  const docId = Number(doctor_id);
  const doctor = db.prepare("SELECT * FROM doctors WHERE id = ?").get(docId) as
    | { id: number; name: string }
    | undefined;

  if (!doctor || !subject || !message) {
    res.status(400).json({ error: "Doctor, subject, and consultation message are required." });
    return;
  }
  const now = new Date().toISOString();
  const info = db
    .prepare(`
      INSERT INTO consultations (doctor_id, doctor_name, subject, message, preferred_channel, status, created_at)
      VALUES (?, ?, ?, ?, ?, 'Submitted', ?)
    `)
    .run(
      doctor.id,
      doctor.name,
      String(subject).trim(),
      String(message).trim(),
      String(preferred_channel || "Secure Portal Message").trim(),
      now
    );

  const created = db.prepare("SELECT * FROM consultations WHERE id = ?").get(Number(info.lastInsertRowid));
  res.status(201).json(created);
});

// 6. Appointment Booking
app.post("/api/appointments", (req: Request, res: Response) => {
  const { doctor_id, appointment_date, appointment_time, visit_type, reason, notes } = req.body ?? {};
  const docId = Number(doctor_id);
  const doctor = db.prepare("SELECT * FROM doctors WHERE id = ?").get(docId) as
    | { id: number; name: string; specialty: string }
    | undefined;

  if (!doctor || !appointment_date || !appointment_time || !reason) {
    res.status(400).json({ error: "Doctor, date, time, and visit reason are required." });
    return;
  }

  const now = new Date().toISOString();
  const info = db
    .prepare(`
      INSERT INTO appointments (doctor_id, doctor_name, specialty, appointment_date, appointment_time, visit_type, reason, status, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Scheduled', ?, ?)
    `)
    .run(
      doctor.id,
      doctor.name,
      doctor.specialty,
      String(appointment_date).trim(),
      String(appointment_time).trim(),
      String(visit_type || "In-Person").trim(),
      String(reason).trim(),
      String(notes || "").trim(),
      now
    );

  const created = db.prepare("SELECT * FROM appointments WHERE id = ?").get(Number(info.lastInsertRowid));
  res.status(201).json(created);
});

app.patch("/api/appointments/:id/status", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { status } = req.body ?? {};
  const allowed = ["Scheduled", "Completed", "Cancelled"];
  if (!allowed.includes(status)) {
    res.status(400).json({ error: "Invalid appointment status." });
    return;
  }
  db.prepare("UPDATE appointments SET status = ? WHERE id = ?").run(status, id);
  const updated = db.prepare("SELECT * FROM appointments WHERE id = ?").get(id);
  res.json(updated);
});

// 7. Emergency Contacts
app.post("/api/emergency-contacts", (req: Request, res: Response) => {
  const { name, relationship, phone, notes, is_primary } = req.body ?? {};
  if (!name || !relationship || !phone) {
    res.status(400).json({ error: "Name, relationship, and phone number are required." });
    return;
  }
  if (is_primary) {
    db.prepare("UPDATE emergency_contacts SET is_primary = 0").run();
  }
  const info = db
    .prepare(`
      INSERT INTO emergency_contacts (name, relationship, phone, notes, is_primary)
      VALUES (?, ?, ?, ?, ?)
    `)
    .run(
      String(name).trim(),
      String(relationship).trim(),
      String(phone).trim(),
      String(notes || "").trim(),
      is_primary ? 1 : 0
    );

  const created = db.prepare("SELECT * FROM emergency_contacts WHERE id = ?").get(Number(info.lastInsertRowid));
  res.status(201).json(created);
});

app.delete("/api/emergency-contacts/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  db.prepare("DELETE FROM emergency_contacts WHERE id = ?").run(id);
  res.json({ deleted: id });
});

async function startServer(): Promise<void> {
  const httpServer = createServer(app);

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const isHmrDisabled = process.env.DISABLE_HMR === "true";
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: isHmrDisabled ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);

    app.get("/{*path}", async (req: Request, res: Response, next) => {
      if (req.path.startsWith("/api")) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(process.cwd(), "index.html");
        let html = fs.readFileSync(indexPath, "utf-8");
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ "Content-Type": "text/html" }).end(html);
      } catch (e) {
        next(e);
      }
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Healthcare Assistant server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

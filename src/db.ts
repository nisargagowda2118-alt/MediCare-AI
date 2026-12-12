import { DatabaseSync } from "node:sqlite";
import path from "node:path";

const dbPath = path.resolve(process.cwd(), "healthcare.db");
export const db = new DatabaseSync(dbPath);

export function initDatabase(): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS patient_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      full_name TEXT NOT NULL,
      date_of_birth TEXT NOT NULL,
      blood_type TEXT NOT NULL,
      height_cm INTEGER NOT NULL,
      weight_kg REAL NOT NULL,
      allergies TEXT NOT NULL,
      chronic_conditions TEXT NOT NULL,
      primary_physician TEXT NOT NULL,
      insurance_provider TEXT NOT NULL,
      member_id TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      specialty TEXT NOT NULL,
      credentials TEXT NOT NULL,
      clinic_name TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      languages TEXT NOT NULL,
      experience_years INTEGER NOT NULL,
      next_available TEXT NOT NULL,
      telehealth_available INTEGER NOT NULL DEFAULT 1,
      bio TEXT NOT NULL,
      avatar_url TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS medicines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      dosage TEXT NOT NULL,
      frequency TEXT NOT NULL,
      schedule_time TEXT NOT NULL,
      prescribed_by TEXT NOT NULL,
      instructions TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      taken_today INTEGER NOT NULL DEFAULT 0,
      last_taken_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      doctor_id INTEGER NOT NULL,
      doctor_name TEXT NOT NULL,
      specialty TEXT NOT NULL,
      appointment_date TEXT NOT NULL,
      appointment_time TEXT NOT NULL,
      visit_type TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Scheduled',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS health_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      record_date TEXT NOT NULL,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      provider TEXT NOT NULL,
      summary TEXT NOT NULL,
      vitals_bp TEXT NOT NULL DEFAULT '',
      vitals_hr INTEGER,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS consultations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      doctor_id INTEGER NOT NULL,
      doctor_name TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      preferred_channel TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Submitted',
      created_at TEXT NOT NULL,
      FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS emergency_contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      relationship TEXT NOT NULL,
      phone TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      is_primary INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS ai_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT 'General Health',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS symptom_checks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      symptoms_text TEXT NOT NULL,
      duration TEXT NOT NULL,
      severity TEXT NOT NULL,
      guidance_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const profileCount = db.prepare("SELECT COUNT(*) as count FROM patient_profile").get() as { count: number };
  if (profileCount.count === 0) {
    db.prepare(`
      INSERT INTO patient_profile (
        id, full_name, date_of_birth, blood_type, height_cm, weight_kg,
        allergies, chronic_conditions, primary_physician, insurance_provider, member_id, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "Jordan Rivera",
      "1991-06-18",
      "O+",
      174,
      71.5,
      "Penicillin (mild rash), Seasonal pollen",
      "Mild hypertension (managed)",
      "Dr. Evelyn Chen, MD",
      "BlueCross BlueShield PPO",
      "BCBS-8842-9014",
      new Date().toISOString()
    );
  }

  const doctorCount = db.prepare("SELECT COUNT(*) as count FROM doctors").get() as { count: number };
  if (doctorCount.count === 0) {
    const insertDoc = db.prepare(`
      INSERT INTO doctors (
        name, specialty, credentials, clinic_name, address, phone, email,
        languages, experience_years, next_available, telehealth_available, bio, avatar_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertDoc.run(
      "Dr. Evelyn Chen",
      "Internal Medicine",
      "MD, FACP",
      "Bayview General Medical Center",
      "450 Sutter St, Suite 820, San Francisco, CA",
      "(415) 555-0142",
      "e.chen@bayviewmedical.example",
      "English, Mandarin",
      12,
      "Tomorrow, 09:30 AM",
      1,
      "Board-certified internist focusing on preventive care, metabolic wellness, and longitudinal management of chronic conditions.",
      "/src/assets/images/doctor_maya_lin_1797053767292.jpg"
    );

    insertDoc.run(
      "Dr. Michael Sterling",
      "Cardiology",
      "MD, FACC",
      "Pacific Heart & Vascular Institute",
      "1100 Van Ness Ave, Floor 4, San Francisco, CA",
      "(415) 555-0188",
      "m.sterling@pacificheart.example",
      "English",
      18,
      "Dec 14, 11:00 AM",
      1,
      "Preventive cardiologist specializing in blood pressure management, lipid optimization, and non-invasive cardiac diagnostics.",
      "/src/assets/images/doctor_marcus_vance_1797053766780.jpg"
    );

    insertDoc.run(
      "Dr. Sarah Jenkins",
      "Family Medicine",
      "MD, FAAFP",
      "Harbor Primary Care Clinic",
      "780 Embarcadero Blvd, Suite 210, San Francisco, CA",
      "(415) 555-0165",
      "s.jenkins@harborprimary.example",
      "English, Spanish",
      14,
      "Today, 04:15 PM",
      1,
      "Comprehensive primary care physician supporting adults and families with acute illness visits, immunizations, and lifestyle medicine.",
      "/src/assets/images/doctor_elena_rostova_1797053767149.jpg"
    );

    insertDoc.run(
      "Dr. Marcus Adebayo",
      "Dermatology",
      "MD, FAAD",
      "Clearview Dermatology Associates",
      "2100 Webster St, Suite 305, San Francisco, CA",
      "(415) 555-0193",
      "m.adebayo@clearviewderm.example",
      "English, Yoruba",
      9,
      "Dec 15, 02:00 PM",
      1,
      "Clinical dermatologist treating eczema, seasonal skin reactions, acne, and performing annual preventive skin screenings.",
      "/src/assets/images/doctor_samuel_okafor_1797053767675.jpg"
    );
  }

  const medCount = db.prepare("SELECT COUNT(*) as count FROM medicines").get() as { count: number };
  if (medCount.count === 0) {
    const insertMed = db.prepare(`
      INSERT INTO medicines (
        name, dosage, frequency, schedule_time, prescribed_by, instructions, active, taken_today, last_taken_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    insertMed.run("Lisinopril", "10 mg", "Once daily", "08:00", "Dr. Evelyn Chen", "Take in the morning with water. Monitor blood pressure.", 1, 1, now, now);
    insertMed.run("Vitamin D3", "2,000 IU", "Once daily", "12:30", "Dr. Evelyn Chen", "Take with lunch containing healthy fats for best absorption.", 1, 0, null, now);
    insertMed.run("Cetirizine", "10 mg", "As needed (Evening)", "21:00", "Dr. Sarah Jenkins", "Take at bedtime during high pollen days.", 1, 0, null, now);
  }

  const apptCount = db.prepare("SELECT COUNT(*) as count FROM appointments").get() as { count: number };
  if (apptCount.count === 0) {
    const insertAppt = db.prepare(`
      INSERT INTO appointments (
        doctor_id, doctor_name, specialty, appointment_date, appointment_time, visit_type, reason, status, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    insertAppt.run(1, "Dr. Evelyn Chen", "Internal Medicine", "2026-12-16", "09:30 AM", "In-Person", "Quarterly blood pressure & metabolic panel review", "Scheduled", "Bring home BP log from past 14 days.", now);
    insertAppt.run(2, "Dr. Michael Sterling", "Cardiology", "2026-12-22", "11:00 AM", "Telehealth", "Preventive cardiology follow-up & ECG review", "Scheduled", "Video link opens 10 minutes before visit.", now);
    insertAppt.run(3, "Dr. Sarah Jenkins", "Family Medicine", "2026-10-14", "02:30 PM", "In-Person", "Annual wellness exam & seasonal flu vaccination", "Completed", "All routine labs within reference range.", now);
  }

  const recCount = db.prepare("SELECT COUNT(*) as count FROM health_records").get() as { count: number };
  if (recCount.count === 0) {
    const insertRec = db.prepare(`
      INSERT INTO health_records (
        record_date, category, title, provider, summary, vitals_bp, vitals_hr, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    insertRec.run("2026-11-28", "Lab Result", "Comprehensive Metabolic & Lipid Panel", "Bayview Clinical Lab", "Fasting glucose 91 mg/dL, Total Cholesterol 178 mg/dL, LDL 96 mg/dL, HDL 58 mg/dL. All markers within target range.", "118/76", 68, now);
    insertRec.run("2026-10-14", "Annual Physical", "Annual Preventive Wellness Visit", "Dr. Sarah Jenkins", "Physical exam unremarkable. Seasonal influenza vaccine administered (left deltoid). Continued current Lisinopril 10 mg daily.", "120/78", 70, now);
    insertRec.run("2026-08-05", "Cardiology Note", "Baseline Echocardiogram & BP Review", "Dr. Michael Sterling", "Normal left ventricular ejection fraction (62%). Home blood pressure averaging 119/77 mmHg.", "119/77", 66, now);
  }

  const emCount = db.prepare("SELECT COUNT(*) as count FROM emergency_contacts").get() as { count: number };
  if (emCount.count === 0) {
    const insertEm = db.prepare(`
      INSERT INTO emergency_contacts (name, relationship, phone, notes, is_primary)
      VALUES (?, ?, ?, ?, ?)
    `);
    insertEm.run("Elena Rivera", "Spouse / Primary Contact", "(415) 555-0119", "Has copy of medication list and advance directive.", 1);
    insertEm.run("Marcus Rivera", "Brother", "(415) 555-0174", "Secondary local contact in San Francisco.", 0);
  }

  const aiCount = db.prepare("SELECT COUNT(*) as count FROM ai_messages").get() as { count: number };
  if (aiCount.count === 0) {
    const insertMsg = db.prepare(`
      INSERT INTO ai_messages (role, content, topic, created_at) VALUES (?, ?, ?, ?)
    `);
    const now = new Date().toISOString();
    insertMsg.run(
      "assistant",
      "Hello Jordan. I am your Smart Healthcare Assistant. You can ask me general wellness questions, learn about everyday health topics, or prepare questions for your upcoming visit with Dr. Evelyn Chen. Remember: I provide general health education only and cannot diagnose medical conditions or replace your physician.",
      "Welcome",
      now
    );
  }
}

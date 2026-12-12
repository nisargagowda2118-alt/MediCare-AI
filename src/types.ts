export type NavTab =
  | "overview"
  | "assistant"
  | "symptoms"
  | "medicines"
  | "records"
  | "doctors"
  | "emergency";

export interface PatientProfile {
  id: number;
  full_name: string;
  date_of_birth: string;
  blood_type: string;
  height_cm: number;
  weight_kg: number;
  allergies: string;
  chronic_conditions: string;
  primary_physician: string;
  insurance_provider: string;
  member_id: string;
  updated_at: string;
}

export interface Doctor {
  id: number;
  name: string;
  specialty: string;
  credentials: string;
  clinic_name: string;
  address: string;
  phone: string;
  email: string;
  languages: string;
  experience_years: number;
  next_available: string;
  telehealth_available: number;
  bio: string;
  avatar_url: string;
}

export interface Medicine {
  id: number;
  name: string;
  dosage: string;
  frequency: string;
  schedule_time: string;
  prescribed_by: string;
  instructions: string;
  active: number;
  taken_today: number;
  last_taken_at: string | null;
  created_at: string;
}

export interface Appointment {
  id: number;
  doctor_id: number;
  doctor_name: string;
  specialty: string;
  appointment_date: string;
  appointment_time: string;
  visit_type: string;
  reason: string;
  status: string;
  notes: string;
  created_at: string;
}

export interface HealthRecord {
  id: number;
  record_date: string;
  category: string;
  title: string;
  provider: string;
  summary: string;
  vitals_bp: string;
  vitals_hr: number | null;
  created_at: string;
}

export interface Consultation {
  id: number;
  doctor_id: number;
  doctor_name: string;
  subject: string;
  message: string;
  preferred_channel: string;
  status: string;
  created_at: string;
}

export interface EmergencyContact {
  id: number;
  name: string;
  relationship: string;
  phone: string;
  notes: string;
  is_primary: number;
}

export interface AiMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  topic: string;
  created_at: string;
}

export interface SymptomGuidance {
  careLevel: string;
  overview: string;
  commonFactors: string[];
  selfCareTips: string[];
  warningSigns: string[];
  recommendedSpecialty: string;
  disclaimer: string;
}

export interface SymptomCheck {
  id: number;
  symptoms_text: string;
  duration: string;
  severity: string;
  guidance_json: string;
  created_at: string;
}

export interface DashboardData {
  profile: PatientProfile;
  doctors: Doctor[];
  medicines: Medicine[];
  appointments: Appointment[];
  records: HealthRecord[];
  consultations: Consultation[];
  emergencyContacts: EmergencyContact[];
  aiMessages: AiMessage[];
  symptomChecks: SymptomCheck[];
}

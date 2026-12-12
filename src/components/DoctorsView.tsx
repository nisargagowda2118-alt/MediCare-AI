import React, { useState } from "react";
import { Calendar, CheckCircle2, Mail, MapPin, MessageSquare, Phone, Video, X } from "lucide-react";
import type { Appointment, Consultation, Doctor } from "../types";

interface DoctorsViewProps {
  doctors: Doctor[];
  appointments: Appointment[];
  consultations: Consultation[];
  onBookAppointment: (payload: {
    doctor_id: number;
    appointment_date: string;
    appointment_time: string;
    visit_type: string;
    reason: string;
    notes: string;
  }) => Promise<void>;
  onUpdateAppointmentStatus: (id: number, status: "Scheduled" | "Completed" | "Cancelled") => Promise<void>;
  onSendConsultation: (payload: {
    doctor_id: number;
    subject: string;
    message: string;
    preferred_channel: string;
  }) => Promise<void>;
}

const TIME_SLOTS = ["09:00 AM", "09:30 AM", "10:30 AM", "11:30 AM", "02:00 PM", "03:30 PM", "04:15 PM"];

export const DoctorsView: React.FC<DoctorsViewProps> = ({
  doctors,
  appointments,
  consultations,
  onBookAppointment,
  onUpdateAppointmentStatus,
  onSendConsultation,
}) => {
  const [specialtyFilter, setSpecialtyFilter] = useState("All");
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  // Booking modal state
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [apptDate, setApptDate] = useState("2026-12-18");
  const [apptTime, setApptTime] = useState("10:30 AM");
  const [visitType, setVisitType] = useState<"In-Person" | "Telehealth">("In-Person");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Consultation modal state
  const [consultDoctor, setConsultDoctor] = useState<Doctor | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [channel, setChannel] = useState("Secure Portal Message");

  const specialties = ["All", ...Array.from(new Set(doctors.map((d) => d.specialty)))];
  const filteredDoctors = doctors.filter(
    (d) => specialtyFilter === "All" || d.specialty === specialtyFilter
  );

  const scheduledAppointments = appointments.filter((a) => a.status === "Scheduled");

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDoctor || !reason.trim()) return;
    setSubmitting(true);
    try {
      await onBookAppointment({
        doctor_id: bookingDoctor.id,
        appointment_date: apptDate,
        appointment_time: apptTime,
        visit_type: visitType,
        reason: reason.trim(),
        notes: notes.trim(),
      });
      setBookingDoctor(null);
      setReason("");
      setNotes("");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConsultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consultDoctor || !subject.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      await onSendConsultation({
        doctor_id: consultDoctor.id,
        subject: subject.trim(),
        message: message.trim(),
        preferred_channel: channel,
      });
      setConsultDoctor(null);
      setSubject("");
      setMessage("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Specialty Filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Doctor Consultation & Appointments</h1>
          <p className="text-sm text-slate-500 mt-1">
            Connect with board-certified physicians via secure messaging, video visit, or in-clinic appointment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg self-start">
          {specialties.map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() => setSpecialtyFilter(spec)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                specialtyFilter === spec
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {/* Doctor Directory Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredDoctors.map((doc) => {
          const imgFailed = failedImages[doc.id];
          return (
            <article
              key={doc.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-blue-50 border border-slate-200 shrink-0 flex items-center justify-center">
                    {!imgFailed ? (
                      <img
                        src={doc.avatar_url}
                        alt={doc.name}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [doc.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-sm font-semibold text-blue-800">
                        {doc.name
                          .replace("Dr. ", "")
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-slate-900 truncate">
                      {doc.name}, {doc.credentials}
                    </h2>
                    <p className="text-xs font-medium text-blue-700 mt-0.5">
                      {doc.specialty} · {doc.experience_years} yrs experience
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Next available: <span className="font-medium text-slate-700">{doc.next_available}</span>
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{doc.bio}</p>

                <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      {doc.clinic_name} · {doc.address}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                      <Phone className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      {doc.phone}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      {doc.email}
                    </span>
                  </div>
                  <p className="text-slate-500">
                    Languages: {doc.languages} · {doc.telehealth_available ? "Telehealth & In-Person" : "In-Person Only"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingDoctor(doc)}
                  className="flex-1 min-h-[42px] px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  <span>Book Appointment</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConsultDoctor(doc)}
                  className="flex-1 min-h-[42px] px-4 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>Consult Doctor</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Upcoming Appointments & Sent Consultations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">Upcoming Appointments</h2>
            <p className="text-xs text-slate-500 mt-0.5">Manage your scheduled clinic and telehealth visits</p>
          </div>
          {scheduledAppointments.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">No upcoming appointments scheduled.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {scheduledAppointments.map((appt) => (
                <li key={appt.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{appt.doctor_name}</span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-xs font-medium text-blue-700">{appt.specialty}</span>
                    </div>
                    <p className="text-xs font-mono-tabular text-slate-700">
                      {appt.appointment_date} at {appt.appointment_time} · {appt.visit_type}
                    </p>
                    <p className="text-xs text-slate-500">{appt.reason}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateAppointmentStatus(appt.id, "Completed")}
                      className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Complete</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateAppointmentStatus(appt.id, "Cancelled")}
                      className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-red-50 hover:text-red-700 hover:border-red-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">Consultation Messages</h2>
            <p className="text-xs text-slate-500 mt-0.5">Recent inquiries sent to care teams</p>
          </div>
          {consultations.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">
              No consultation messages sent yet. Use “Consult Doctor” on any clinician card to start a secure inquiry.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {consultations.map((c) => (
                <li key={c.id} className="p-5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900">{c.doctor_name}</span>
                    <span className="text-blue-700 font-medium">{c.status}</span>
                  </div>
                  <p className="text-xs font-medium text-slate-800">{c.subject}</p>
                  <p className="text-xs text-slate-500 line-clamp-2">{c.message}</p>
                  <p className="text-[11px] text-slate-400">
                    {c.preferred_channel} · <span className="font-mono-tabular">{c.created_at.slice(0, 10)}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Book Appointment Modal */}
      {bookingDoctor && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-5 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Book Appointment</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {bookingDoctor.name} · {bookingDoctor.specialty}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingDoctor(null)}
                aria-label="Close appointment dialog"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="appt-date" className="block text-xs font-medium text-slate-700 mb-1">
                    Preferred Date
                  </label>
                  <input
                    id="appt-date"
                    type="date"
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="appt-time" className="block text-xs font-medium text-slate-700 mb-1">
                    Time Slot
                  </label>
                  <select
                    id="appt-time"
                    value={apptTime}
                    onChange={(e) => setApptTime(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-700 mb-1.5">Visit Format</span>
                <div className="grid grid-cols-2 gap-2">
                  {(["In-Person", "Telehealth"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setVisitType(mode)}
                      className={`min-h-[42px] px-3 py-2 text-xs font-medium rounded-lg border inline-flex items-center justify-center gap-2 cursor-pointer ${
                        visitType === mode
                          ? "bg-blue-700 text-white border-blue-700"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {mode === "Telehealth" && <Video className="w-4 h-4" aria-hidden="true" />}
                      <span>{mode}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="appt-reason" className="block text-xs font-medium text-slate-700 mb-1">
                  Reason for Visit
                </label>
                <input
                  id="appt-reason"
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g., Follow-up consultation or annual checkup"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  required
                />
              </div>

              <div>
                <label htmlFor="appt-notes" className="block text-xs font-medium text-slate-700 mb-1">
                  Notes for Clinician (optional)
                </label>
                <textarea
                  id="appt-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any symptoms, medications, or questions to prepare..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingDoctor(null)}
                  className="min-h-[42px] px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !reason.trim()}
                  className="min-h-[42px] px-5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Scheduling..." : "Confirm Appointment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Consult Doctor Modal */}
      {consultDoctor && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-5 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Consult {consultDoctor.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {consultDoctor.specialty} · {consultDoctor.clinic_name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConsultDoctor(null)}
                aria-label="Close consultation dialog"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConsultSubmit} className="space-y-4">
              <div>
                <label htmlFor="consult-channel" className="block text-xs font-medium text-slate-700 mb-1">
                  Preferred Response Method
                </label>
                <select
                  id="consult-channel"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="Secure Portal Message">Secure Portal Message</option>
                  <option value="Phone Callback">Phone Callback</option>
                  <option value="Video Consultation">Video Consultation</option>
                </select>
              </div>

              <div>
                <label htmlFor="consult-subject" className="block text-xs font-medium text-slate-700 mb-1">
                  Subject
                </label>
                <input
                  id="consult-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Question about prescription timing"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  required
                />
              </div>

              <div>
                <label htmlFor="consult-msg" className="block text-xs font-medium text-slate-700 mb-1">
                  Message to Care Team
                </label>
                <textarea
                  id="consult-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share non-urgent clinical questions for the doctor's team..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConsultDoctor(null)}
                  className="min-h-[42px] px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !subject.trim() || !message.trim()}
                  className="min-h-[42px] px-5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Sending..." : "Send Consultation Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

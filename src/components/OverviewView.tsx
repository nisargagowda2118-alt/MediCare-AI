import React, { useState } from "react";
import {
  Activity,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  MessageSquareHeart,
  PhoneCall,
  Pill,
  Stethoscope,
} from "lucide-react";
import type { DashboardData, NavTab } from "../types";

interface OverviewViewProps {
  data: DashboardData;
  onNavigate: (tab: NavTab) => void;
  onToggleDose: (medicineId: number) => Promise<void>;
  onQuickAskAi: (question: string) => Promise<void>;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  data,
  onNavigate,
  onToggleDose,
  onQuickAskAi,
}) => {
  const [quickPrompt, setQuickPrompt] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const activeMeds = data.medicines.filter((m) => m.active === 1);
  const takenCount = activeMeds.filter((m) => m.taken_today === 1).length;
  const upcomingAppointments = data.appointments.filter((a) => a.status === "Scheduled");
  const nextAppt = upcomingAppointments[0];
  const latestRecord = data.records[0];

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onQuickAskAi(quickPrompt.trim());
      setQuickPrompt("");
      onNavigate("assistant");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome & Quick AI Ask */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-blue-700 mb-2">
              Personal Care Overview · {data.profile.primary_physician}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Good evening, {data.profile.full_name.split(" ")[0]}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              Review today’s medication schedule, check upcoming clinic visits, or ask the AI Health Assistant a general wellness question.
            </p>
          </div>

          <form onSubmit={handleQuickSubmit} className="w-full lg:max-w-md shrink-0">
            <label htmlFor="overview-quick-ai" className="block text-xs font-medium text-slate-700 mb-1.5">
              Quick Health Question
            </label>
            <div className="flex items-center gap-2">
              <input
                id="overview-quick-ai"
                type="text"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="e.g., How can I improve sleep hygiene?"
                className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/20"
              />
              <button
                type="submit"
                disabled={submitting || !quickPrompt.trim()}
                className="min-h-[44px] px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {submitting ? "Sending..." : "Ask AI"}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 4-Column Clinical Metrics Strip */}
      <section aria-label="Key Health Indicators" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Daily Medicines</span>
            <Pill className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 font-mono-tabular">
            {takenCount} / {activeMeds.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Doses marked taken today</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Scheduled Visits</span>
            <Calendar className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 font-mono-tabular">
            {upcomingAppointments.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 truncate">
            {nextAppt ? `Next: ${nextAppt.appointment_date}` : "No visits scheduled"}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Latest Blood Pressure</span>
            <Activity className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 font-mono-tabular">
            {latestRecord?.vitals_bp || "118/76"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {latestRecord?.vitals_hr ? `Resting HR ${latestRecord.vitals_hr} bpm` : "mmHg · Within target"}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Emergency Support</span>
            <PhoneCall className="w-4 h-4 text-red-600" aria-hidden="true" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 font-mono-tabular">911</p>
          <button
            type="button"
            onClick={() => onNavigate("emergency")}
            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 cursor-pointer"
          >
            View local contacts & ERs <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Main Split: Medication Checklist + Upcoming Care */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Today's Medications */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Today’s Medicine Schedule</h2>
              <p className="text-xs text-slate-500 mt-0.5">Mark prescribed doses once taken</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("medicines")}
              className="text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Manage all
            </button>
          </div>

          {activeMeds.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-sm text-slate-600">No active medicine reminders yet.</p>
              <button
                type="button"
                onClick={() => onNavigate("medicines")}
                className="mt-3 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Add Prescription Reminder
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activeMeds.map((med) => {
                const taken = med.taken_today === 1;
                return (
                  <li key={med.id} className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <span className="truncate">{med.name}</span>
                        <span className="text-slate-400 font-normal">·</span>
                        <span className="font-mono-tabular text-xs font-medium text-blue-700">{med.dosage}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        <span className="font-mono-tabular">{med.schedule_time}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{med.frequency}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{med.prescribed_by}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleDose(med.id)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        taken
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                          : "bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100"
                      }`}
                    >
                      {taken ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                          <span>Taken</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-4 h-4 text-blue-700" aria-hidden="true" />
                          <span>Mark Taken</span>
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Care Navigation & Next Appointment */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">Next Appointment</h2>
              <button
                type="button"
                onClick={() => onNavigate("doctors")}
                className="text-xs font-medium text-blue-700 hover:text-blue-900 cursor-pointer"
              >
                Book new
              </button>
            </div>

            {nextAppt ? (
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{nextAppt.doctor_name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {nextAppt.specialty} · {nextAppt.visit_type}
                  </p>
                </div>
                <div className="py-3 border-y border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Date & Time</span>
                  <span className="font-mono-tabular font-medium text-slate-900">
                    {nextAppt.appointment_date} · {nextAppt.appointment_time}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{nextAppt.reason}</p>
              </div>
            ) : (
              <div className="py-4">
                <p className="text-sm text-slate-600">You have no upcoming appointments.</p>
                <button
                  type="button"
                  onClick={() => onNavigate("doctors")}
                  className="mt-3 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
                >
                  Schedule Doctor Visit
                </button>
              </div>
            )}
          </section>

          <section className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            <button
              type="button"
              onClick={() => onNavigate("assistant")}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-blue-50/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <MessageSquareHeart className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">AI Health Assistant</p>
                  <p className="text-xs text-slate-500">Ask general wellness and care questions</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate("symptoms")}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-blue-50/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Stethoscope className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Symptom Information</p>
                  <p className="text-xs text-slate-500">Non-diagnostic care & warning sign guide</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate("records")}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-blue-50/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Activity className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Health Records & Profile</p>
                  <p className="text-xs text-slate-500">
                    {data.profile.blood_type} Blood Type · {data.records.length} clinical records
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};

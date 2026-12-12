import React, { useState } from "react";
import { CheckCircle2, Circle, Clock, Pause, Play, Plus, Trash2 } from "lucide-react";
import type { Medicine } from "../types";

interface MedicineViewProps {
  medicines: Medicine[];
  onAddMedicine: (payload: {
    name: string;
    dosage: string;
    frequency: string;
    schedule_time: string;
    prescribed_by: string;
    instructions: string;
  }) => Promise<void>;
  onToggleDose: (id: number) => Promise<void>;
  onToggleActive: (id: number) => Promise<void>;
  onDeleteMedicine: (id: number) => Promise<void>;
}

export const MedicineView: React.FC<MedicineViewProps> = ({
  medicines,
  onAddMedicine,
  onToggleDose,
  onToggleActive,
  onDeleteMedicine,
}) => {
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("Once daily");
  const [scheduleTime, setScheduleTime] = useState("08:00");
  const [prescribedBy, setPrescribedBy] = useState("Dr. Evelyn Chen");
  const [instructions, setInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | "paused">("all");

  const activeMeds = medicines.filter((m) => m.active === 1);
  const takenCount = activeMeds.filter((m) => m.taken_today === 1).length;

  const filteredMedicines = medicines.filter((m) => {
    if (filter === "active") return m.active === 1;
    if (filter === "paused") return m.active === 0;
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dosage.trim() || !scheduleTime) {
      setError("Please enter the medicine name, dosage, and reminder time.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onAddMedicine({
        name: name.trim(),
        dosage: dosage.trim(),
        frequency,
        schedule_time: scheduleTime,
        prescribed_by: prescribedBy.trim() || "Primary Physician",
        instructions: instructions.trim() || "Follow prescriber instructions.",
      });
      setName("");
      setDosage("");
      setInstructions("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save medicine reminder.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Adherence Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Medicine Reminders</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track medications prescribed by your healthcare professionals and mark daily doses.
          </p>
        </div>
        <div className="flex items-center gap-6 shrink-0">
          <div>
            <p className="text-xs text-slate-500">Taken Today</p>
            <p className="text-xl font-bold text-blue-700 font-mono-tabular">
              {takenCount} / {activeMeds.length}
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
          <div>
            <p className="text-xs text-slate-500">Total Prescriptions</p>
            <p className="text-xl font-bold text-slate-900 font-mono-tabular">{medicines.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add Reminder Form */}
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Add Prescribed Medicine</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="med-name" className="block text-xs font-medium text-slate-700 mb-1">
                Medicine Name
              </label>
              <input
                id="med-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Atorvastatin"
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="med-dosage" className="block text-xs font-medium text-slate-700 mb-1">
                  Dosage
                </label>
                <input
                  id="med-dosage"
                  type="text"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="e.g., 20 mg"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>

              <div>
                <label htmlFor="med-time" className="block text-xs font-medium text-slate-700 mb-1">
                  Reminder Time
                </label>
                <input
                  id="med-time"
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono-tabular focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="med-freq" className="block text-xs font-medium text-slate-700 mb-1">
                Frequency
              </label>
              <select
                id="med-freq"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
              >
                <option value="Once daily">Once daily</option>
                <option value="Twice daily">Twice daily</option>
                <option value="With meals">With meals</option>
                <option value="At bedtime">At bedtime</option>
                <option value="As needed">As needed</option>
              </select>
            </div>

            <div>
              <label htmlFor="med-prescriber" className="block text-xs font-medium text-slate-700 mb-1">
                Prescribed By
              </label>
              <input
                id="med-prescriber"
                type="text"
                value={prescribedBy}
                onChange={(e) => setPrescribedBy(e.target.value)}
                placeholder="Physician name"
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="med-notes" className="block text-xs font-medium text-slate-700 mb-1">
                Care Instructions
              </label>
              <textarea
                id="med-notes"
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g., Take with food in the evening"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>

            {error && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? "Saving..." : "Set Medicine Reminder"}</span>
            </button>
          </form>
        </section>

        {/* Reminder List */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">Prescription Schedule</h2>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(["all", "active", "paused"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    filter === tab
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {filteredMedicines.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-600">No medicine reminders match this filter.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filteredMedicines.map((med) => {
                const isTaken = med.taken_today === 1;
                const isActive = med.active === 1;
                return (
                  <li key={med.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className={`text-base font-semibold ${isActive ? "text-slate-900" : "text-slate-400"}`}>
                          {med.name}
                        </h3>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="font-mono-tabular text-xs font-semibold text-blue-700">
                          {med.dosage}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="text-xs font-medium text-slate-500">
                          {isActive ? "Active Reminder" : "Paused"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 font-mono-tabular text-slate-700 font-medium">
                          <Clock className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                          {med.schedule_time}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{med.frequency}</span>
                        <span aria-hidden="true">·</span>
                        <span>Prescribed by {med.prescribed_by}</span>
                      </div>

                      <p className="text-xs text-slate-600 pt-1">{med.instructions}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isActive && (
                        <button
                          type="button"
                          onClick={() => onToggleDose(med.id)}
                          className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                            isTaken
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                              : "bg-blue-700 text-white hover:bg-blue-800"
                          }`}
                        >
                          {isTaken ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                              <span>Taken Today</span>
                            </>
                          ) : (
                            <>
                              <Circle className="w-4 h-4" aria-hidden="true" />
                              <span>Mark Taken</span>
                            </>
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleActive(med.id)}
                        title={isActive ? "Pause reminder" : "Resume reminder"}
                        aria-label={isActive ? `Pause ${med.name}` : `Resume ${med.name}`}
                        className="min-h-[40px] min-w-[40px] px-2.5 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 hover:text-slate-900 inline-flex items-center justify-center cursor-pointer"
                      >
                        {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteMedicine(med.id)}
                        title="Delete reminder"
                        aria-label={`Delete ${med.name}`}
                        className="min-h-[40px] min-w-[40px] px-2.5 py-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 hover:border-red-200 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

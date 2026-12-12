import React, { useState } from "react";
import { Edit3, FileText, Plus, Search, ShieldCheck, Trash2 } from "lucide-react";
import type { Appointment, HealthRecord, PatientProfile } from "../types";

interface RecordsViewProps {
  profile: PatientProfile;
  records: HealthRecord[];
  appointments: Appointment[];
  onUpdateProfile: (payload: Omit<PatientProfile, "id" | "updated_at">) => Promise<void>;
  onAddRecord: (payload: {
    record_date: string;
    category: string;
    title: string;
    provider: string;
    summary: string;
    vitals_bp: string;
    vitals_hr: number | null;
  }) => Promise<void>;
  onDeleteRecord: (id: number) => Promise<void>;
}

const CATEGORIES = ["All", "Lab Result", "Annual Physical", "Cardiology Note", "Immunization", "Personal Vital Log"];

export const RecordsView: React.FC<RecordsViewProps> = ({
  profile,
  records,
  appointments,
  onUpdateProfile,
  onAddRecord,
  onDeleteRecord,
}) => {
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    full_name: profile.full_name,
    date_of_birth: profile.date_of_birth,
    blood_type: profile.blood_type,
    height_cm: profile.height_cm,
    weight_kg: profile.weight_kg,
    allergies: profile.allergies,
    chronic_conditions: profile.chronic_conditions,
    primary_physician: profile.primary_physician,
    insurance_provider: profile.insurance_provider,
    member_id: profile.member_id,
  });

  const [showAddRecord, setShowAddRecord] = useState(false);
  const [recDate, setRecDate] = useState("2026-12-11");
  const [recCategory, setRecCategory] = useState("Lab Result");
  const [recTitle, setRecTitle] = useState("");
  const [recProvider, setRecProvider] = useState("");
  const [recSummary, setRecSummary] = useState("");
  const [recBp, setRecBp] = useState("");
  const [recHr, setRecHr] = useState("");

  const [categoryFilter, setCategoryFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);

  const filteredRecords = records.filter((r) => {
    const matchesCat = categoryFilter === "All" || r.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.provider.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateProfile(profileForm);
      setEditingProfile(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recTitle.trim() || !recSummary.trim()) return;
    setSaving(true);
    try {
      await onAddRecord({
        record_date: recDate,
        category: recCategory,
        title: recTitle.trim(),
        provider: recProvider.trim() || "Self-Recorded",
        summary: recSummary.trim(),
        vitals_bp: recBp.trim(),
        vitals_hr: recHr ? Number(recHr) : null,
      });
      setRecTitle("");
      setRecProvider("");
      setRecSummary("");
      setRecBp("");
      setRecHr("");
      setShowAddRecord(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Personal Health Profile */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
            <div>
              <h1 className="text-lg font-semibold text-slate-900">Personal Health Information</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Stored locally in encrypted-ready SQLite database · Last updated{" "}
                <span className="font-mono-tabular">{profile.updated_at.slice(0, 10)}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setProfileForm({
                full_name: profile.full_name,
                date_of_birth: profile.date_of_birth,
                blood_type: profile.blood_type,
                height_cm: profile.height_cm,
                weight_kg: profile.weight_kg,
                allergies: profile.allergies,
                chronic_conditions: profile.chronic_conditions,
                primary_physician: profile.primary_physician,
                insurance_provider: profile.insurance_provider,
                member_id: profile.member_id,
              });
              setEditingProfile(!editingProfile);
            }}
            className="min-h-[40px] px-4 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{editingProfile ? "Cancel Edit" : "Edit Health Profile"}</span>
          </button>
        </div>

        {editingProfile ? (
          <form onSubmit={handleSaveProfile} className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={profileForm.full_name}
                onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Date of Birth</label>
              <input
                type="date"
                value={profileForm.date_of_birth}
                onChange={(e) => setProfileForm({ ...profileForm, date_of_birth: e.target.value })}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Blood Type</label>
              <input
                type="text"
                value={profileForm.blood_type}
                onChange={(e) => setProfileForm({ ...profileForm, blood_type: e.target.value })}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Height (cm)</label>
              <input
                type="number"
                value={profileForm.height_cm}
                onChange={(e) => setProfileForm({ ...profileForm, height_cm: Number(e.target.value) })}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={profileForm.weight_kg}
                onChange={(e) => setProfileForm({ ...profileForm, weight_kg: Number(e.target.value) })}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Primary Physician</label>
              <input
                type="text"
                value={profileForm.primary_physician}
                onChange={(e) => setProfileForm({ ...profileForm, primary_physician: e.target.value })}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Known Allergies</label>
              <input
                type="text"
                value={profileForm.allergies}
                onChange={(e) => setProfileForm({ ...profileForm, allergies: e.target.value })}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Managed Conditions</label>
              <input
                type="text"
                value={profileForm.chronic_conditions}
                onChange={(e) => setProfileForm({ ...profileForm, chronic_conditions: e.target.value })}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Insurance Provider</label>
              <input
                type="text"
                value={profileForm.insurance_provider}
                onChange={(e) => setProfileForm({ ...profileForm, insurance_provider: e.target.value })}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Member ID</label>
              <input
                type="text"
                value={profileForm.member_id}
                onChange={(e) => setProfileForm({ ...profileForm, member_id: e.target.value })}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="min-h-[40px] px-5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        ) : (
          <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
            <div>
              <dt className="text-xs text-slate-500">Patient Name</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-0.5">{profile.full_name}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Date of Birth</dt>
              <dd className="text-sm font-medium text-slate-900 font-mono-tabular mt-0.5">{profile.date_of_birth}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Blood Type & Vitals</dt>
              <dd className="text-sm font-medium text-slate-900 font-mono-tabular mt-0.5">
                {profile.blood_type} · {profile.height_cm} cm · {profile.weight_kg} kg
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Insurance Coverage</dt>
              <dd className="text-sm font-medium text-slate-900 mt-0.5">
                {profile.insurance_provider} (<span className="font-mono-tabular">{profile.member_id}</span>)
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">Allergies</dt>
              <dd className="text-sm font-medium text-slate-900 mt-0.5">{profile.allergies}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">Ongoing Conditions</dt>
              <dd className="text-sm font-medium text-slate-900 mt-0.5">{profile.chronic_conditions}</dd>
            </div>
          </dl>
        )}
      </section>

      {/* Clinical Records & Lab Logs */}
      <section className="bg-white border border-slate-200 rounded-xl">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Clinical Records & Vital Logs</h2>
            <p className="text-xs text-slate-500 mt-0.5">Search lab results, clinic summaries, or log home readings</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search records..."
                className="min-h-[40px] pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowAddRecord(!showAddRecord)}
              className="min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{showAddRecord ? "Close Form" : "Add Health Record"}</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-6 py-3 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? "bg-blue-700 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {showAddRecord && (
          <form onSubmit={handleCreateRecord} className="p-6 bg-blue-50/40 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
              <input
                type="date"
                value={recDate}
                onChange={(e) => setRecDate(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={recCategory}
                onChange={(e) => setRecCategory(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
              >
                {CATEGORIES.filter((c) => c !== "All").map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
              <input
                type="text"
                value={recTitle}
                onChange={(e) => setRecTitle(e.target.value)}
                placeholder="e.g., Home Blood Pressure Log"
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Clinic / Provider</label>
              <input
                type="text"
                value={recProvider}
                onChange={(e) => setRecProvider(e.target.value)}
                placeholder="e.g., Dr. Evelyn Chen"
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Blood Pressure (optional)</label>
              <input
                type="text"
                value={recBp}
                onChange={(e) => setRecBp(e.target.value)}
                placeholder="e.g., 118/76"
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Heart Rate bpm (optional)</label>
              <input
                type="number"
                value={recHr}
                onChange={(e) => setRecHr(e.target.value)}
                placeholder="e.g., 68"
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg font-mono-tabular"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Clinical Summary / Notes</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={recSummary}
                  onChange={(e) => setRecSummary(e.target.value)}
                  placeholder="Observations, lab values, or follow-up notes..."
                  className="flex-1 min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                />
                <button
                  type="submit"
                  disabled={saving || !recTitle.trim() || !recSummary.trim()}
                  className="min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 whitespace-nowrap cursor-pointer"
                >
                  Save Entry
                </button>
              </div>
            </div>
          </form>
        )}

        {filteredRecords.length === 0 ? (
          <div className="p-8 text-center">
            <FileText className="w-7 h-7 text-slate-300 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm text-slate-600">No health records match your filter.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredRecords.map((rec) => (
              <li key={rec.id} className="p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular font-medium text-slate-700">{rec.record_date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-blue-700">{rec.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rec.provider}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{rec.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{rec.summary}</p>
                  {(rec.vitals_bp || rec.vitals_hr) && (
                    <p className="text-xs font-mono-tabular text-slate-700 pt-1">
                      {rec.vitals_bp ? `BP: ${rec.vitals_bp} mmHg` : ""}
                      {rec.vitals_bp && rec.vitals_hr ? "  ·  " : ""}
                      {rec.vitals_hr ? `HR: ${rec.vitals_hr} bpm` : ""}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteRecord(rec.id)}
                  aria-label={`Delete record ${rec.title}`}
                  className="min-h-[38px] min-w-[38px] px-2.5 py-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 hover:border-red-200 inline-flex items-center justify-center shrink-0 self-start cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Appointment History Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">Appointment History</h2>
          <p className="text-xs text-slate-500 mt-0.5">Complete log of scheduled, completed, and cancelled visits</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-medium text-slate-500 bg-slate-50/70">
                <th className="py-3 px-6">Date & Time</th>
                <th className="py-3 px-4">Clinician</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {appointments.map((appt) => (
                <tr key={appt.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-6 font-mono-tabular text-xs text-slate-800 whitespace-nowrap">
                    {appt.appointment_date} · {appt.appointment_time}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-slate-900">{appt.doctor_name}</div>
                    <div className="text-xs text-slate-500">{appt.specialty}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">{appt.visit_type}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs">{appt.reason}</td>
                  <td className="py-3.5 px-6 text-right text-xs font-medium whitespace-nowrap">
                    <span
                      className={
                        appt.status === "Scheduled"
                          ? "text-blue-700"
                          : appt.status === "Completed"
                            ? "text-emerald-700"
                            : "text-slate-500"
                      }
                    >
                      {appt.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

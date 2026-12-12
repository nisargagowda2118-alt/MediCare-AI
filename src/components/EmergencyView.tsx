import React, { useState } from "react";
import { AlertCircle, Hospital, MapPin, PhoneCall, Plus, ShieldAlert, Trash2 } from "lucide-react";
import type { EmergencyContact } from "../types";

interface EmergencyViewProps {
  contacts: EmergencyContact[];
  onAddContact: (payload: {
    name: string;
    relationship: string;
    phone: string;
    notes: string;
    is_primary: boolean;
  }) => Promise<void>;
  onDeleteContact: (id: number) => Promise<void>;
}

const LOCAL_EMERGENCY_SERVICES = [
  {
    name: "Emergency Medical Services (EMS / Fire / Police)",
    number: "911",
    tel: "tel:911",
    hours: "24/7 Immediate Dispatch",
    description: "Life-threatening emergencies, chest pain, severe trauma, or trouble breathing.",
    urgent: true,
  },
  {
    name: "Suicide & Crisis Lifeline",
    number: "988",
    tel: "tel:988",
    hours: "24/7 Free & Confidential",
    description: "Immediate emotional support, mental health crisis counseling, and local referral.",
    urgent: false,
  },
  {
    name: "Poison Control Center",
    number: "1-800-222-1222",
    tel: "tel:18002221222",
    hours: "24/7 Toxicology Hotline",
    description: "Medication mix-ups, accidental ingestion, chemical exposure, or bite guidance.",
    urgent: false,
  },
  {
    name: "City Nurse Advice Line",
    number: "(415) 555-0100",
    tel: "tel:4155550100",
    hours: "24/7 Triage Nurse",
    description: "After-hours symptom triage and urgent care vs. clinic decision support.",
    urgent: false,
  },
];

const LOCAL_HOSPITALS = [
  {
    name: "UCSF Medical Center Emergency Department",
    address: "505 Parnassus Ave, San Francisco, CA 94143",
    distance: "2.4 miles",
    phone: "(415) 353-1238",
    capabilities: "Level I Trauma · 24/7 Cardiac & Stroke Center",
  },
  {
    name: "Zuckerberg San Francisco General Hospital",
    address: "1001 Potrero Ave, San Francisco, CA 94110",
    distance: "3.1 miles",
    phone: "(628) 206-8000",
    capabilities: "24/7 Emergency Department · Level I Trauma",
  },
  {
    name: "Bayview Urgent Care Clinic",
    address: "450 Sutter St, Ground Floor, San Francisco, CA 94108",
    distance: "0.8 miles",
    phone: "(415) 555-0140",
    capabilities: "Walk-In Urgent Care · Daily 08:00 AM - 09:00 PM",
  },
];

const EMERGENCY_SIGNS = [
  "Chest pain, pressure, or tightness radiating to arm, jaw, or back",
  "Sudden difficulty breathing, shortness of breath, or bluish lips",
  "Sudden facial drooping, arm weakness, or slurred speech",
  "Severe allergic reaction with throat swelling or hives",
  "Uncontrolled bleeding, severe burns, or loss of consciousness",
];

export const EmergencyView: React.FC<EmergencyViewProps> = ({
  contacts,
  onAddContact,
  onDeleteContact,
}) => {
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !relationship.trim() || !phone.trim()) return;
    setSaving(true);
    try {
      await onAddContact({
        name: name.trim(),
        relationship: relationship.trim(),
        phone: phone.trim(),
        notes: notes.trim(),
        is_primary: isPrimary,
      });
      setName("");
      setRelationship("");
      setPhone("");
      setNotes("");
      setIsPrimary(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Urgent Call Banner */}
      <section className="bg-red-50 border border-red-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h1 className="text-lg font-semibold text-red-950">Emergency Support & Local Contacts</h1>
            <p className="text-sm text-red-900 mt-1">
              If you or someone nearby is experiencing a life-threatening medical emergency, call local emergency services immediately.
            </p>
          </div>
        </div>
        <a
          href="tel:911"
          className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <PhoneCall className="w-4 h-4" aria-hidden="true" />
          <span>Call 911 Now</span>
        </a>
      </section>

      {/* Public Emergency Hotlines */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {LOCAL_EMERGENCY_SERVICES.map((svc) => (
          <div
            key={svc.name}
            className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4"
          >
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-slate-900">{svc.name}</h2>
              <p className="text-xs text-slate-500">{svc.hours}</p>
              <p className="text-xs text-slate-600 leading-relaxed pt-1">{svc.description}</p>
            </div>
            <a
              href={svc.tel}
              className={`min-h-[40px] px-3.5 py-2 text-xs font-mono-tabular font-semibold rounded-lg whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                svc.urgent
                  ? "bg-red-700 text-white hover:bg-red-800"
                  : "bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100"
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{svc.number}</span>
            </a>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Nearby Hospitals & Urgent Care */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Hospital className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">Nearby Emergency & Urgent Care</h2>
          </div>
          <ul className="divide-y divide-slate-100">
            {LOCAL_HOSPITALS.map((hosp) => (
              <li key={hosp.name} className="p-6 space-y-1.5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-slate-900">{hosp.name}</h3>
                  <span className="text-xs font-mono-tabular font-medium text-blue-700 whitespace-nowrap">
                    {hosp.distance}
                  </span>
                </div>
                <p className="text-xs text-slate-600 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{hosp.address}</span>
                </p>
                <p className="text-xs text-slate-500">{hosp.capabilities}</p>
                <div className="pt-1">
                  <a
                    href={`tel:${hosp.phone.replace(/[^0-9]/g, "")}`}
                    className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-medium text-blue-700 hover:text-blue-900"
                  >
                    <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{hosp.phone}</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>

          <div className="p-6 bg-slate-50 border-t border-slate-100 rounded-b-xl">
            <h3 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5 mb-2">
              <AlertCircle className="w-4 h-4 text-red-600" aria-hidden="true" />
              <span>When to Call 911 Immediately</span>
            </h3>
            <ul className="space-y-1.5">
              {EMERGENCY_SIGNS.map((sign) => (
                <li key={sign} className="text-xs text-slate-600 flex items-start gap-2">
                  <span>·</span>
                  <span>{sign}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Personal Emergency Contacts */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Personal Emergency Contacts</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Family members or caregivers to notify during an urgent medical event
            </p>
          </div>

          <ul className="divide-y divide-slate-100 border border-slate-100 rounded-lg">
            {contacts.map((c) => (
              <li key={c.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{c.name}</span>
                    {c.is_primary === 1 && (
                      <span className="text-xs font-medium text-blue-700">· Primary</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {c.relationship} · <span className="font-mono-tabular text-slate-700">{c.phone}</span>
                  </p>
                  {c.notes && <p className="text-xs text-slate-500 mt-0.5">{c.notes}</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`tel:${c.phone.replace(/[^0-9]/g, "")}`}
                    className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 inline-flex items-center gap-1"
                  >
                    <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Call</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onDeleteContact(c.id)}
                    aria-label={`Delete contact ${c.name}`}
                    className="min-h-[38px] min-w-[38px] px-2 py-1.5 border border-slate-200 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <form onSubmit={handleSubmit} className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900">Add Emergency Contact</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                required
              />
              <input
                type="text"
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                placeholder="Relationship (e.g., Parent)"
                className="min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                required
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number"
                className="min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular"
                required
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes (optional)"
                className="min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isPrimary}
                onChange={(e) => setIsPrimary(e.target.checked)}
                className="rounded border-slate-300 text-blue-700"
              />
              <span>Set as primary emergency contact</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{saving ? "Saving..." : "Save Contact"}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

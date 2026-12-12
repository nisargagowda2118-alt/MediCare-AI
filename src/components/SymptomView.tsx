import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Search, Stethoscope } from "lucide-react";
import type { NavTab, SymptomCheck, SymptomGuidance } from "../types";

interface SymptomViewProps {
  history: SymptomCheck[];
  onAnalyzeSymptoms: (payload: {
    symptoms: string;
    duration: string;
    severity: string;
  }) => Promise<SymptomGuidance>;
  onNavigate: (tab: NavTab) => void;
}

const COMMON_SYMPTOMS = [
  "Mild headache",
  "Seasonal nasal congestion",
  "Sore throat",
  "Fatigue",
  "Dry cough",
  "Mild stomach discomfort",
  "Muscle soreness",
  "Dizziness when standing",
];

const DURATIONS = ["Less than 24 hours", "1-3 days", "4-7 days", "Over 1 week"];
const SEVERITIES = ["Mild", "Moderate", "Severe"];

export const SymptomView: React.FC<SymptomViewProps> = ({
  history,
  onAnalyzeSymptoms,
  onNavigate,
}) => {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [customDescription, setCustomDescription] = useState("");
  const [duration, setDuration] = useState("1-3 days");
  const [severity, setSeverity] = useState("Mild");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeGuidance, setActiveGuidance] = useState<SymptomGuidance | null>(() => {
    if (history.length > 0) {
      try {
        return JSON.parse(history[0].guidance_json) as SymptomGuidance;
      } catch {
        return null;
      }
    }
    return null;
  });

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const combined = [
      ...selectedSymptoms,
      customDescription.trim() ? customDescription.trim() : "",
    ]
      .filter(Boolean)
      .join(", ");

    if (!combined) {
      setError("Select at least one symptom or describe what you are experiencing.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const result = await onAnalyzeSymptoms({
        symptoms: combined,
        duration,
        severity,
      });
      setActiveGuidance(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to retrieve symptom guidance.");
    } finally {
      setLoading(false);
    }
  };

  const loadHistoryItem = (item: SymptomCheck) => {
    try {
      setActiveGuidance(JSON.parse(item.guidance_json) as SymptomGuidance);
    } catch {
      // Ignore malformed JSON
    }
  };

  return (
    <div className="space-y-6">
      {/* Non-Diagnostic Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 sm:p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs sm:text-sm text-blue-950 leading-relaxed">
          <span className="font-semibold">Symptom Information Guide (Non-Diagnostic):</span>{" "}
          This tool offers general educational context and red-flag awareness based on symptoms you describe. It does not diagnose medical conditions. If you have chest pain, difficulty breathing, or sudden weakness, seek emergency medical care immediately.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Symptom Input Form */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h1 className="text-lg font-semibold text-slate-900">Describe Your Symptoms</h1>
          <p className="text-xs text-slate-500 mt-1">
            Select common symptoms or enter your own details below
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-2">
                Common Symptoms
              </span>
              <div className="flex flex-wrap gap-2">
                {COMMON_SYMPTOMS.map((sym) => {
                  const active = selectedSymptoms.includes(sym);
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => toggleSymptom(sym)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? "bg-blue-700 text-white border-blue-700"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {sym}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="symptom-details" className="block text-xs font-medium text-slate-700 mb-1.5">
                Additional Details
              </label>
              <textarea
                id="symptom-details"
                rows={3}
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
                placeholder="Describe how it feels, what makes it better or worse, or any fever/triggers..."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="symptom-duration" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Duration
                </label>
                <select
                  id="symptom-duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                >
                  {DURATIONS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-700 mb-1.5">
                  Severity
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                  {SEVERITIES.map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSeverity(sev)}
                      className={`min-h-[34px] text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        severity === sev
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>{loading ? "Generating Guidance..." : "Get Symptom Information"}</span>
            </button>
          </form>
        </section>

        {/* Guidance Output & History */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            {activeGuidance ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-xs text-slate-500">Suggested Care Tier</p>
                    <h2 className="text-lg font-semibold text-slate-900 mt-0.5">
                      {activeGuidance.careLevel}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate("doctors")}
                    className="min-h-[40px] px-4 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Stethoscope className="w-4 h-4" aria-hidden="true" />
                    <span>Consult {activeGuidance.recommendedSpecialty}</span>
                  </button>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-1.5">General Overview</h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{activeGuidance.overview}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2.5">Common Considerations</h3>
                    <ul className="space-y-2">
                      {activeGuidance.commonFactors.map((item, idx) => (
                        <li key={idx} className="text-xs sm:text-sm text-slate-700 flex items-start gap-2">
                          <span className="text-blue-600 font-semibold">·</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2.5">Supportive Self-Care</h3>
                    <ul className="space-y-2">
                      {activeGuidance.selfCareTips.map((tip, idx) => (
                        <li key={idx} className="text-xs sm:text-sm text-slate-700 flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm mb-2">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                    <span>When to Seek Prompt Medical Attention</span>
                  </div>
                  <ul className="space-y-1.5">
                    {activeGuidance.warningSigns.map((sign, idx) => (
                      <li key={idx} className="text-xs sm:text-sm text-amber-950 flex items-start gap-2">
                        <span>·</span>
                        <span>{sign}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                  {activeGuidance.disclaimer}
                </p>
              </div>
            ) : (
              <div className="py-10 text-center max-w-md mx-auto">
                <Stethoscope className="w-8 h-8 text-blue-600 mx-auto mb-3" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900">Ready for Symptom Guidance</h2>
                <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                  Choose any symptoms on the left or describe how you feel to view general educational context, home care tips, and warning signs.
                </p>
              </div>
            )}
          </section>

          {history.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-sm font-semibold text-slate-900 mb-3">Recent Symptom Checks</h2>
              <ul className="divide-y divide-slate-100">
                {history.slice(0, 5).map((item) => (
                  <li key={item.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{item.symptoms_text}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.duration} · {item.severity} · <span className="font-mono-tabular">{item.created_at.slice(0, 10)}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => loadHistoryItem(item)}
                      className="text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      View
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

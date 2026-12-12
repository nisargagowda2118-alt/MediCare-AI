import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Calendar,
  FileHeart,
  HeartPulse,
  LayoutDashboard,
  Menu,
  MessageSquareHeart,
  PhoneCall,
  Pill,
  Stethoscope,
  X,
} from "lucide-react";
import type { DashboardData, NavTab, PatientProfile, SymptomGuidance } from "./types";
import { OverviewView } from "./components/OverviewView";
import { AssistantView } from "./components/AssistantView";
import { SymptomView } from "./components/SymptomView";
import { MedicineView } from "./components/MedicineView";
import { RecordsView } from "./components/RecordsView";
import { DoctorsView } from "./components/DoctorsView";
import { EmergencyView } from "./components/EmergencyView";

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "assistant", label: "AI Assistant", icon: MessageSquareHeart },
  { id: "symptoms", label: "Symptoms", icon: Stethoscope },
  { id: "medicines", label: "Medicines", icon: Pill },
  { id: "records", label: "Health Records", icon: FileHeart },
  { id: "doctors", label: "Doctors & Booking", icon: Calendar },
  { id: "emergency", label: "Emergency", icon: PhoneCall },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 3200);
  };

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard");
      if (!res.ok) throw new Error("Failed to load healthcare dashboard.");
      const json = (await res.json()) as DashboardData;
      setData(json);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const handleNavigate = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  // AI Health Assistant handlers
  const handleSendAiMessage = async (message: string, topic: string) => {
    const res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, topic }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || "Failed to send message.");
    await fetchDashboard();
  };

  const handleClearAiChat = async () => {
    const res = await fetch("/api/ai/chat", { method: "DELETE" });
    if (res.ok) {
      await fetchDashboard();
      showToast("Conversation cleared.");
    }
  };

  // Symptom Information handler
  const handleAnalyzeSymptoms = async (payload: {
    symptoms: string;
    duration: string;
    severity: string;
  }): Promise<SymptomGuidance> => {
    const res = await fetch("/api/ai/symptoms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || "Unable to retrieve symptom guidance.");
    await fetchDashboard();
    return body.guidance as SymptomGuidance;
  };

  // Medicine handlers
  const handleAddMedicine = async (payload: {
    name: string;
    dosage: string;
    frequency: string;
    schedule_time: string;
    prescribed_by: string;
    instructions: string;
  }) => {
    const res = await fetch("/api/medicines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || "Could not add medicine reminder.");
    await fetchDashboard();
    showToast(`Added reminder for ${payload.name}.`);
  };

  const handleToggleDose = async (id: number) => {
    const res = await fetch(`/api/medicines/${id}/toggle-dose`, { method: "PATCH" });
    if (res.ok) {
      await fetchDashboard();
    }
  };

  const handleToggleMedActive = async (id: number) => {
    const res = await fetch(`/api/medicines/${id}/toggle-active`, { method: "PATCH" });
    if (res.ok) {
      await fetchDashboard();
    }
  };

  const handleDeleteMedicine = async (id: number) => {
    const res = await fetch(`/api/medicines/${id}`, { method: "DELETE" });
    if (res.ok) {
      await fetchDashboard();
      showToast("Medicine reminder removed.");
    }
  };

  // Profile & Health Records handlers
  const handleUpdateProfile = async (payload: Omit<PatientProfile, "id" | "updated_at">) => {
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await fetchDashboard();
      showToast("Personal health profile saved.");
    }
  };

  const handleAddRecord = async (payload: {
    record_date: string;
    category: string;
    title: string;
    provider: string;
    summary: string;
    vitals_bp: string;
    vitals_hr: number | null;
  }) => {
    const res = await fetch("/api/records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await fetchDashboard();
      showToast("Health record added.");
    }
  };

  const handleDeleteRecord = async (id: number) => {
    const res = await fetch(`/api/records/${id}`, { method: "DELETE" });
    if (res.ok) {
      await fetchDashboard();
      showToast("Health record deleted.");
    }
  };

  // Doctors & Appointments handlers
  const handleBookAppointment = async (payload: {
    doctor_id: number;
    appointment_date: string;
    appointment_time: string;
    visit_type: string;
    reason: string;
    notes: string;
  }) => {
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await fetchDashboard();
      showToast("Appointment scheduled.");
    }
  };

  const handleUpdateAppointmentStatus = async (
    id: number,
    status: "Scheduled" | "Completed" | "Cancelled"
  ) => {
    const res = await fetch(`/api/appointments/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await fetchDashboard();
      showToast(`Appointment marked ${status.toLowerCase()}.`);
    }
  };

  const handleSendConsultation = async (payload: {
    doctor_id: number;
    subject: string;
    message: string;
    preferred_channel: string;
  }) => {
    const res = await fetch("/api/consultations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await fetchDashboard();
      showToast("Consultation inquiry submitted.");
    }
  };

  // Emergency Contacts handlers
  const handleAddEmergencyContact = async (payload: {
    name: string;
    relationship: string;
    phone: string;
    notes: string;
    is_primary: boolean;
  }) => {
    const res = await fetch("/api/emergency-contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await fetchDashboard();
      showToast("Emergency contact added.");
    }
  };

  const handleDeleteEmergencyContact = async (id: number) => {
    const res = await fetch(`/api/emergency-contacts/${id}`, { method: "DELETE" });
    if (res.ok) {
      await fetchDashboard();
      showToast("Emergency contact removed.");
    }
  };

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label || "Overview";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center gap-2.5 border-b border-slate-100">
          <div className="w-8 h-8 rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0">
            <HeartPulse className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="font-display font-bold text-base tracking-tight text-slate-900 whitespace-nowrap">
            CarePulse Health
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Primary Healthcare Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isEmergency = item.id === "emergency";
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center gap-3 transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? isEmergency
                      ? "bg-red-50 text-red-800"
                      : "bg-blue-50 text-blue-800"
                    : isEmergency
                      ? "text-red-700 hover:bg-red-50/70"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive
                      ? isEmergency
                        ? "text-red-700"
                        : "text-blue-700"
                      : isEmergency
                        ? "text-red-600"
                        : "text-slate-400"
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {data && (
          <div className="p-4 border-t border-slate-100">
            <div className="px-2 py-1">
              <p className="text-xs font-semibold text-slate-900 truncate">{data.profile.full_name}</p>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                Blood {data.profile.blood_type} · {data.profile.insurance_provider}
              </p>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-slate-200 z-10">
            <div className="h-14 px-5 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-700 text-white flex items-center justify-center">
                  <HeartPulse className="w-4 h-4" aria-hidden="true" />
                </div>
                <span className="font-display font-bold text-sm text-slate-900">CarePulse Health</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center gap-3 ${
                      isActive
                        ? "bg-blue-50 text-blue-800"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract (3 zones) */}
        <header className="h-14 lg:h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8 sticky top-0 z-30">
          {/* Zone 1: Menu + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-h-[40px] min-w-[40px] -ml-1.5 inline-flex items-center justify-center text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">Care Portal</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 truncate">{activeNavLabel}</span>
            </div>
          </div>

          {/* Zone 2: Quick Section Links on Desktop */}
          <nav className="hidden xl:flex items-center gap-6 text-xs font-medium text-slate-600" aria-label="Quick section links">
            <button
              type="button"
              onClick={() => handleNavigate("assistant")}
              className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              AI Assistant
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("symptoms")}
              className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Symptom Guide
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("medicines")}
              className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Medicines
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("records")}
              className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Records
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate("doctors")}
              className="min-h-[38px] px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Visit
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {loading ? (
            <div className="space-y-6" aria-busy="true">
              <div className="h-32 bg-white border border-slate-200 rounded-xl animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
                ))}
              </div>
              <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
            </div>
          ) : error || !data ? (
            <div className="bg-white border border-red-200 rounded-xl p-8 text-center max-w-md mx-auto mt-10">
              <Activity className="w-8 h-8 text-red-600 mx-auto mb-3" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">Unable to Load Dashboard</h2>
              <p className="text-sm text-slate-600 mt-1">{error || "Please try refreshing."}</p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  void fetchDashboard();
                }}
                className="mt-4 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {activeTab === "overview" && (
                <OverviewView
                  data={data}
                  onNavigate={handleNavigate}
                  onToggleDose={handleToggleDose}
                  onQuickAskAi={(question) => handleSendAiMessage(question, "General Health")}
                />
              )}
              {activeTab === "assistant" && (
                <AssistantView
                  messages={data.aiMessages}
                  onSendMessage={handleSendAiMessage}
                  onClearChat={handleClearAiChat}
                />
              )}
              {activeTab === "symptoms" && (
                <SymptomView
                  history={data.symptomChecks}
                  onAnalyzeSymptoms={handleAnalyzeSymptoms}
                  onNavigate={handleNavigate}
                />
              )}
              {activeTab === "medicines" && (
                <MedicineView
                  medicines={data.medicines}
                  onAddMedicine={handleAddMedicine}
                  onToggleDose={handleToggleDose}
                  onToggleActive={handleToggleMedActive}
                  onDeleteMedicine={handleDeleteMedicine}
                />
              )}
              {activeTab === "records" && (
                <RecordsView
                  profile={data.profile}
                  records={data.records}
                  appointments={data.appointments}
                  onUpdateProfile={handleUpdateProfile}
                  onAddRecord={handleAddRecord}
                  onDeleteRecord={handleDeleteRecord}
                />
              )}
              {activeTab === "doctors" && (
                <DoctorsView
                  doctors={data.doctors}
                  appointments={data.appointments}
                  consultations={data.consultations}
                  onBookAppointment={handleBookAppointment}
                  onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
                  onSendConsultation={handleSendConsultation}
                />
              )}
              {activeTab === "emergency" && (
                <EmergencyView
                  contacts={data.emergencyContacts}
                  onAddContact={handleAddEmergencyContact}
                  onDeleteContact={handleDeleteEmergencyContact}
                />
              )}
            </>
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-200 bg-white text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>AI-Powered Smart Healthcare Assistant · Educational guidance only, not a medical diagnosis.</span>
          <button
            type="button"
            onClick={() => handleNavigate("emergency")}
            className="text-red-700 font-medium hover:underline cursor-pointer"
          >
            Local Emergency Support (911)
          </button>
        </footer>
      </div>

      {/* Transient Confirmation Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

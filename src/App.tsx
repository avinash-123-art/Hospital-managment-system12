import {useCallback, useEffect, useState} from 'react';
import {Menu, Stethoscope} from 'lucide-react';
import {api, setAuthToken} from './api/client';
import {AuthScreen} from './components/AuthScreen';
import {Sidebar} from './components/Sidebar';
import {DashboardView} from './components/DashboardView';
import {PatientsView} from './components/PatientsView';
import {DoctorsView} from './components/DoctorsView';
import {AppointmentsView} from './components/AppointmentsView';
import {MedicalRecordsView} from './components/MedicalRecordsView';
import {BillingView} from './components/BillingView';
import {StaffView} from './components/StaffView';
import {SpringBootView} from './components/SpringBootView';
import type {
  Appointment,
  Bill,
  BootstrapStatus,
  DashboardStats,
  Department,
  Doctor,
  MedicalRecord,
  NavTab,
  Patient,
  PublicUser,
} from './types/hospital';

export default function App() {
  const [bootstrapStatus, setBootstrapStatus] = useState<BootstrapStatus | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    api
      .getBootstrapStatus()
      .then(setBootstrapStatus)
      .catch(() =>
        setBootstrapStatus({
          initialized: false,
          hasAdminAccount: false,
          envPasscodeConfigured: false,
          staffCount: 0,
        })
      );
  }, []);

  const refreshHospitalData = useCallback(async (currentUser: PublicUser) => {
    setLoadingData(true);
    try {
      const [dash, pts, docs, depts, appts, bils] = await Promise.all([
        api.getDashboard(),
        api.getPatients(),
        api.getDoctors(),
        api.getDepartments(),
        api.getAppointments(),
        api.getBills(),
      ]);
      setStats(dash);
      setPatients(pts);
      setDoctors(docs);
      setDepartments(depts);
      setAppointments(appts);
      setBills(bils);

      if (currentUser.role === 'ADMIN' || currentUser.role === 'DOCTOR') {
        const recs = await api.getMedicalRecords();
        setMedicalRecords(recs);
      } else {
        setMedicalRecords([]);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  const handleAuthenticated = async (authedUser: PublicUser) => {
    setUser(authedUser);
    setActiveTab('dashboard');
    await refreshHospitalData(authedUser);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore network errors on logout
    }
    setAuthToken(null);
    setUser(null);
    setStats(null);
    const nextStatus = await api.getBootstrapStatus().catch(() => bootstrapStatus);
    if (nextStatus) setBootstrapStatus(nextStatus);
  };

  if (!bootstrapStatus) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm text-slate-600">
          <Stethoscope className="w-5 h-5 text-blue-700" />
          <span>Loading MediCare workspace...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        bootstrapStatus={bootstrapStatus}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const tabTitles: Record<NavTab, string> = {
    dashboard: 'Dashboard',
    patients: 'Patients',
    doctors: 'Doctors & Departments',
    appointments: 'Appointments',
    'medical-records': 'Medical Records',
    billing: 'Billing & Invoices',
    staff: 'Staff & Access',
    springboot: 'Spring Boot Code',
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Contextual Top Bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 flex items-center gap-2 truncate">
              <span className="font-medium text-slate-700">MediCare</span>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 truncate">{tabTitles[activeTab]}</span>
            </div>
          </div>

          <div className="text-xs text-slate-600 whitespace-nowrap shrink-0">
            {user.fullName} · {user.role}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {loadingData && !stats ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-500">
              Loading hospital records...
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && stats && (
                <DashboardView
                  stats={stats}
                  appointments={appointments}
                  patients={patients}
                  doctors={doctors}
                  departments={departments}
                  bills={bills}
                  user={user}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'patients' && (
                <PatientsView
                  patients={patients}
                  user={user}
                  onRefresh={() => refreshHospitalData(user)}
                />
              )}

              {activeTab === 'doctors' && (
                <DoctorsView
                  doctors={doctors}
                  departments={departments}
                  user={user}
                  onRefresh={() => refreshHospitalData(user)}
                />
              )}

              {activeTab === 'appointments' && stats && (
                <AppointmentsView
                  appointments={appointments}
                  patients={patients}
                  doctors={doctors}
                  departments={departments}
                  todayDate={stats.todayDate}
                  onRefresh={() => refreshHospitalData(user)}
                />
              )}

              {activeTab === 'medical-records' && stats && (
                <MedicalRecordsView
                  records={medicalRecords}
                  patients={patients}
                  doctors={doctors}
                  user={user}
                  todayDate={stats.todayDate}
                  onRefresh={() => refreshHospitalData(user)}
                />
              )}

              {activeTab === 'billing' && (
                <BillingView
                  bills={bills}
                  patients={patients}
                  doctors={doctors}
                  user={user}
                  onRefresh={() => refreshHospitalData(user)}
                />
              )}

              {activeTab === 'staff' && user.role === 'ADMIN' && (
                <StaffView doctors={doctors} currentUser={user} />
              )}

              {activeTab === 'springboot' && <SpringBootView />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

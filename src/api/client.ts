import type {
  Appointment,
  AppointmentStatus,
  Bill,
  BillServiceItem,
  BootstrapStatus,
  DashboardStats,
  Department,
  Doctor,
  Gender,
  MedicalRecord,
  Patient,
  PaymentMethod,
  PublicUser,
  UserRole,
} from '../types/hospital';

// In-memory session token (never persisted in localStorage/sessionStorage)
let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || `Request failed (${res.status})`);
  }
  return payload as T;
}

export const api = {
  getBootstrapStatus: () => request<BootstrapStatus>('/api/auth/bootstrap-status'),

  bootstrapAdmin: (body: {
    fullName: string;
    email: string;
    password: string;
    doctorEmail?: string;
    doctorPassword?: string;
    receptionistEmail?: string;
    receptionistPassword?: string;
  }) =>
    request<{token: string; user: PublicUser}>('/api/auth/bootstrap', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (email: string, password: string) =>
    request<{token: string; user: PublicUser}>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({email, password}),
    }),

  logout: () => request<{success: boolean}>('/api/auth/logout', {method: 'POST'}),

  getDashboard: () => request<DashboardStats>('/api/dashboard'),

  getUsers: () => request<PublicUser[]>('/api/users'),
  createUser: (body: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    doctorId?: number | null;
  }) => request<PublicUser>('/api/users', {method: 'POST', body: JSON.stringify(body)}),
  toggleUserStatus: (id: number, active: boolean) =>
    request<PublicUser>(`/api/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({active}),
    }),

  getDepartments: () => request<Department[]>('/api/departments'),
  createDepartment: (body: {name: string; code: string; description: string; floor: string}) =>
    request<Department>('/api/departments', {method: 'POST', body: JSON.stringify(body)}),

  getDoctors: () => request<Doctor[]>('/api/doctors'),
  createDoctor: (body: {
    fullName: string;
    email: string;
    phone: string;
    departmentId: number;
    specialization: string;
    qualification: string;
    consultationFee: number;
    availableDays: string[];
    timeSlots: string[];
  }) => request<Doctor>('/api/doctors', {method: 'POST', body: JSON.stringify(body)}),
  updateDoctor: (id: number, body: Partial<Doctor>) =>
    request<Doctor>(`/api/doctors/${id}`, {method: 'PUT', body: JSON.stringify(body)}),
  getDoctorAvailability: (id: number, date: string) =>
    request<{doctorId: number; date: string; timeSlots: {time: string; available: boolean}[]}>(
      `/api/doctors/${id}/availability?date=${encodeURIComponent(date)}`
    ),

  getPatients: (q = '', status = 'all') =>
    request<Patient[]>(
      `/api/patients?q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}`
    ),
  createPatient: (body: {
    fullName: string;
    age: number;
    gender: Gender;
    phone: string;
    email: string;
    address: string;
    bloodGroup: string;
  }) => request<Patient>('/api/patients', {method: 'POST', body: JSON.stringify(body)}),
  updatePatient: (id: number, body: Partial<Patient>) =>
    request<Patient>(`/api/patients/${id}`, {method: 'PUT', body: JSON.stringify(body)}),
  togglePatientActive: (id: number, active: boolean) =>
    request<Patient>(`/api/patients/${id}/deactivate`, {
      method: 'PATCH',
      body: JSON.stringify({active}),
    }),
  deletePatient: (id: number) =>
    request<{deleted: boolean}>(`/api/patients/${id}`, {method: 'DELETE'}),

  getAppointments: () => request<Appointment[]>('/api/appointments'),
  createAppointment: (body: {
    patientId: number;
    doctorId: number;
    departmentId: number;
    appointmentDate: string;
    appointmentTime: string;
    reason: string;
  }) => request<Appointment>('/api/appointments', {method: 'POST', body: JSON.stringify(body)}),
  updateAppointmentStatus: (
    id: number,
    body: {status?: AppointmentStatus; appointmentDate?: string; appointmentTime?: string}
  ) =>
    request<Appointment>(`/api/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  getMedicalRecords: (patientId?: number) =>
    request<MedicalRecord[]>(
      patientId ? `/api/medical-records?patientId=${patientId}` : '/api/medical-records'
    ),
  createMedicalRecord: (body: {
    patientId: number;
    doctorId: number;
    appointmentId?: number | null;
    visitDate: string;
    diagnosis: string;
    symptoms: string;
    clinicalNotes: string;
    prescription: string;
    vitals: string;
  }) => request<MedicalRecord>('/api/medical-records', {method: 'POST', body: JSON.stringify(body)}),

  getBills: () => request<Bill[]>('/api/bills'),
  createBill: (body: {
    patientId: number;
    doctorId?: number | null;
    appointmentId?: number | null;
    consultationFee: number;
    serviceItems: Omit<BillServiceItem, 'id'>[];
    notes: string;
  }) => request<Bill>('/api/bills', {method: 'POST', body: JSON.stringify(body)}),
  recordPayment: (
    billId: number,
    body: {amount: number; method: PaymentMethod; referenceNumber?: string}
  ) =>
    request<{bill: Bill}>(`/api/bills/${billId}/payments`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getJavaProjectTree: () =>
    request<{root: string; files: string[]}>('/api/java-project/tree'),
  getJavaProjectFile: (filePath: string) =>
    request<{path: string; content: string}>(
      `/api/java-project/file?path=${encodeURIComponent(filePath)}`
    ),
};

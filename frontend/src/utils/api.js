const BASE = process.env.REACT_APP_API_URL || '';

const getToken = () => localStorage.getItem('mc_token');

const api = async (endpoint, options = {}) => {
  const token = getToken();
  const res = await fetch(`${BASE}/api${endpoint}`, {
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
};

export const authAPI = {
  login: (body) => api('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => api('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me: () => api('/auth/me'),
  doctors: () => api('/auth/doctors'),
};

export const patientAPI = {
  dashboard: () => api('/patient/dashboard'),
  updateProfile: (body) => api('/patient/profile', { method: 'PATCH', body: JSON.stringify(body) }),
  vitals: () => api('/patient/vitals'),
  addVitals: (body) => api('/patient/vitals', { method: 'POST', body: JSON.stringify(body) }),
  reminders: () => api('/patient/reminders'),
  addReminder: (body) => api('/patient/reminders', { method: 'POST', body: JSON.stringify(body) }),
  updateReminder: (id, body) => api(`/patient/reminders/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteReminder: (id) => api(`/patient/reminders/${id}`, { method: 'DELETE' }),
  messages: () => api('/patient/messages'),
  sendMessage: (body) => api('/patient/messages', { method: 'POST', body: JSON.stringify(body) }),
  bookAppointment: (body) => api('/patient/appointments', { method: 'POST', body: JSON.stringify(body) }),
  contact: (body) => api('/patient/contact', { method: 'POST', body: JSON.stringify(body) }),
  changeDoctor: (body) => api('/patient/doctor', { method: 'PATCH', body: JSON.stringify(body) }),
  volunteer: (body) => api('/patient/volunteer', { method: 'POST', body: JSON.stringify(body) }),
};

export const doctorAPI = {
  dashboard: () => api('/doctor/dashboard'),
  updateProfile: (body) => api('/doctor/profile', { method: 'PATCH', body: JSON.stringify(body) }),
  patients: () => api('/doctor/patients'),
  patient: (id) => api(`/doctor/patients/${id}`),
  addPrescription: (body) => api('/doctor/prescriptions', { method: 'POST', body: JSON.stringify(body) }),
  updateAppointment: (id, body) => api(`/doctor/appointments/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  messages: () => api('/doctor/messages'),
  sendMessage: (body) => api('/doctor/messages', { method: 'POST', body: JSON.stringify(body) }),
  reports: () => api('/doctor/reports'),
};

export const uploadAPI = {
  uploadReport: (formData) => api('/upload/report', { method: 'POST', body: formData }),
  reports: () => api('/upload/reports'),
  downloadUrl: (id) => `${BASE}/api/upload/report/${id}/download`,
};

export const aiAPI = {
  chat: (messages, context) => api('/ai/chat', { method: 'POST', body: JSON.stringify({ messages, context }) }),
};

export default api;

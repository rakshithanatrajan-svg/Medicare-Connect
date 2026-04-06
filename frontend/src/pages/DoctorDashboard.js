import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { doctorAPI } from '../utils/api';
import Sidebar from '../components/Sidebar';
import ChatBot from '../components/ChatBot';
import Toast from '../components/Toast';
import ProfileModal from '../components/ProfileModal';
import DoctorOverview from '../components/doctor/DoctorOverview';
import PatientList from '../components/doctor/PatientList';
import PatientDetail from '../components/doctor/PatientDetail';
import DoctorAppointments from '../components/doctor/DoctorAppointments';
import WritePrescription from '../components/doctor/WritePrescription';
import DoctorMessages from '../components/doctor/DoctorMessages';
import DoctorReports from '../components/doctor/DoctorReports';
import './Dashboard.css';

const NAV = [
  { id: 'overview', label: 'Overview', icon: '⊞' },
  { id: 'patients', label: 'My Patients', icon: '👥' },
  { id: 'appointments', label: 'Appointments', icon: '📅' },
  { id: 'prescriptions', label: 'Write Prescription', icon: '📝' },
  { id: 'reports', label: 'Patient Reports', icon: '📋' },
  { id: 'messages', label: 'Messages', icon: '💬' },
];

export default function DoctorDashboard() {
  const { user, logout } = useAuth();
  const [page, setPage] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const d = await doctorAPI.dashboard();
      setData(d);
    } catch (e) { addToast(e.message, 'error'); }
    finally { setLoading(false); }
  }, [addToast]);

  useEffect(() => { refresh(); }, [refresh]);

  if (loading) return (
    <div className="dash-loading">
      <div className="spinner spinner-dark" style={{ width: 32, height: 32 }} />
      <p>Loading doctor dashboard...</p>
    </div>
  );

  const props = { data, refresh, addToast, user };
  const viewPatient = (p) => { setSelectedPatient(p); setPage('patient-detail'); };

  return (
    <div className="dashboard-layout">
      <Sidebar
        nav={NAV}
        active={page === 'patient-detail' ? 'patients' : page}
        onNav={(id) => { setPage(id); setSelectedPatient(null); }}
        user={user}
        logout={logout}
        unread={data?.unreadMessages || 0}
        role="doctor"
      />

      <main className="dashboard-main">
        <div className="dashboard-topbar">
          <div className="dashboard-topbar__left">
            <h2 className="dashboard-topbar__title">
              {page === 'patient-detail'
                ? `👤 ${selectedPatient?.name || 'Patient'}`
                : `${NAV.find(n => n.id === page)?.icon} ${NAV.find(n => n.id === page)?.label}`}
            </h2>
            <span className="dashboard-topbar__sub">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
          <div className="dashboard-topbar__right">
            <button className="btn btn-ghost btn-sm" onClick={() => setChatOpen(true)}>
              🤖 AI Assistant
            </button>
            <div
              className="topbar-avatar topbar-avatar--doctor"
              onClick={() => setProfileOpen(true)}
              style={{ cursor: 'pointer' }}
              title="View Profile"
            >
              {user.name?.[0]}
            </div>
          </div>
        </div>

        <div className="dashboard-content">
          {page === 'overview' && <DoctorOverview {...props} onNav={setPage} onViewPatient={viewPatient} />}
          {page === 'patients' && <PatientList {...props} onViewPatient={viewPatient} />}
          {page === 'patient-detail' && selectedPatient && <PatientDetail {...props} patient={selectedPatient} onBack={() => setPage('patients')} />}
          {page === 'appointments' && <DoctorAppointments {...props} />}
          {page === 'prescriptions' && <WritePrescription {...props} />}
          {page === 'reports' && <DoctorReports {...props} />}
          {page === 'messages' && <DoctorMessages {...props} />}
        </div>
      </main>

      {chatOpen && <ChatBot onClose={() => setChatOpen(false)} user={user} />}
      {profileOpen && (
        <ProfileModal
          user={user}
          data={data}
          onClose={() => setProfileOpen(false)}
          addToast={addToast}
          refresh={refresh}
        />
      )}

      <div className="toast-wrap">
        {toasts.map(t => <Toast key={t.id} {...t} onClose={() => setToasts(p => p.filter(x => x.id !== t.id))} />)}
      </div>

      {!chatOpen && (
        <button className="chat-fab" onClick={() => setChatOpen(true)} title="AI Assistant">🤖</button>
      )}
    </div>
  );
}
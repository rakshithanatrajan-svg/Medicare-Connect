import React from 'react';
import './index.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';

function AppInner() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16, background:'var(--navy)' }}>
      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#14b8b8" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <span style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', color:'#fff', fontWeight:700 }}>MediCare Connect</span>
      </div>
      <div className="spinner" style={{ width:28, height:28 }} />
    </div>
  );

  if (!user) return <LoginPage />;
  if (user.role === 'doctor') return <DoctorDashboard />;
  return <PatientDashboard />;
}

export default function App() {
  return <AuthProvider><AppInner /></AuthProvider>;
}

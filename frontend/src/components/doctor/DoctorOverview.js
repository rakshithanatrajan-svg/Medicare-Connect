import React from 'react';

export default function DoctorOverview({ data, onNav, onViewPatient }) {
  if (!data) return null;

  const { profile, patients, appointments, prescriptions, messages } = data;

  const todayStr = new Date().toISOString().split('T')[0];
  const pending = (appointments || []).filter(a => a.status === 'pending');
  const todayApts = (appointments || []).filter(a => a.date === todayStr);
  const unreadMessages = (messages || []).filter(m => m.to === profile?._id && !m.read).length;

  const stats = {
    totalPatients: (patients || []).length,
    todayAppointments: todayApts.length,
    pendingAppointments: pending.length,
    unreadMessages,
  };

  return (
    <div className="fade-up">
      {/* Welcome */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--ink)' }}>
          Welcome, {profile?.name}! 👨‍⚕️
        </h2>
        <p style={{ color: 'var(--ink-500)', fontSize: '.9rem', marginTop: 4 }}>
          {profile?.specialization ? `${profile.specialization}${profile.hospital ? ' · ' + profile.hospital : ''}` : 'Doctor Dashboard'}
        </p>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        {[
          { icon: '👥', value: stats.totalPatients, label: 'Total Patients', color: 'navy', nav: 'patients' },
          { icon: '📅', value: stats.todayAppointments, label: "Today's Appointments", color: 'teal', nav: 'appointments' },
          { icon: '⚠️', value: stats.pendingAppointments, label: 'Pending Requests', color: 'amber', nav: 'appointments' },
          { icon: '💬', value: stats.unreadMessages, label: 'Unread Messages', color: 'purple', nav: 'messages' },
        ].map((s, i) => (
          <div key={i} className={`stat-card stat-card--${s.color}`} style={{ cursor: 'pointer' }} onClick={() => onNav(s.nav)}>
            <div className="stat-card__icon">{s.icon}</div>
            <div className="stat-card__value">{s.value}</div>
            <div className="stat-card__label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Pending Appointments */}
        <div className="content-card">
          <div className="content-card__header">
            <span className="content-card__title">⚠️ Pending Requests</span>
            <button className="btn btn-ghost btn-sm" onClick={() => onNav('appointments')}>View All</button>
          </div>
          {pending.length === 0 ? (
            <div className="empty-state" style={{ padding: 28 }}>
              <span style={{ fontSize: '1.8rem' }}>✅</span>
              <p>No pending appointment requests.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead><tr><th>Date</th><th>Time</th><th>Type</th><th>Action</th></tr></thead>
                <tbody>
                  {pending.slice(0, 4).map((a, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{a.date}</td>
                      <td>{a.time}</td>
                      <td>{a.type}</td>
                      <td><button className="btn btn-teal btn-sm" onClick={() => onNav('appointments')}>Review</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Today's Schedule */}
        <div className="content-card">
          <div className="content-card__header">
            <span className="content-card__title">📅 Today's Schedule</span>
          </div>
          {todayApts.length === 0 ? (
            <div className="empty-state" style={{ padding: 28 }}>
              <span style={{ fontSize: '1.8rem' }}>📅</span>
              <p>No appointments scheduled for today.</p>
            </div>
          ) : (
            <div style={{ padding: '8px 0' }}>
              {todayApts.map((a, i) => (
                <div key={i} style={{ padding: '12px 20px', borderBottom: i < todayApts.length - 1 ? '1px solid var(--border-light)' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '.9rem' }}>{a.time}</div>
                    <div style={{ fontSize: '.78rem', color: 'var(--ink-500)' }}>{a.type}{a.notes ? ' · ' + a.notes : ''}</div>
                  </div>
                  <span className={`badge badge-${a.status === 'confirmed' ? 'teal' : 'amber'}`}>{a.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Patients */}
      <div className="content-card" style={{ marginBottom: 24 }}>
        <div className="content-card__header">
          <span className="content-card__title">👥 My Patients</span>
          <button className="btn btn-ghost btn-sm" onClick={() => onNav('patients')}>View All</button>
        </div>
        {(patients || []).length === 0 ? (
          <div className="empty-state" style={{ padding: 32 }}>
            <span style={{ fontSize: '2rem' }}>👥</span>
            <p>No patients assigned yet. Patients will appear here automatically when they register and are linked to your account.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th>Patient</th><th>Blood Group</th><th>Phone</th><th>Last Visit</th><th>Action</th></tr></thead>
              <tbody>
                {(patients || []).slice(0, 5).map((p, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,var(--teal),var(--navy))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '.82rem', flexShrink: 0 }}>{p.name?.[0]}</div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '.86rem' }}>{p.name}</div>
                          <div style={{ fontSize: '.72rem', color: 'var(--ink-300)' }}>{p.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-teal">{p.bloodGroup || '—'}</span></td>
                    <td style={{ fontSize: '.82rem', color: 'var(--ink-500)' }}>{p.phone || '—'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '.75rem', color: 'var(--ink-300)' }}>{p.lastVisit || 'No visits yet'}</td>
                    <td><button className="btn btn-ghost btn-sm" onClick={() => onViewPatient(p)}>View →</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Prescriptions */}
      <div className="content-card">
        <div className="content-card__header">
          <span className="content-card__title">📝 Recent Prescriptions</span>
          <button className="btn btn-teal btn-sm" onClick={() => onNav('prescriptions')}>Write New</button>
        </div>
        {(prescriptions || []).length === 0 ? (
          <div className="empty-state" style={{ padding: 32 }}>
            <span style={{ fontSize: '2rem' }}>📝</span>
            <p>No prescriptions written yet. Use Write Prescription to prescribe medicines to your patients.</p>
            <button className="btn btn-teal btn-sm" onClick={() => onNav('prescriptions')}>Write Prescription</button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th>Patient</th><th>Diagnosis</th><th>Date</th><th>Medicines</th></tr></thead>
              <tbody>
                {[...(prescriptions || [])].reverse().slice(0, 4).map((rx, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{(patients || []).find(p => p._id===rx.patientId)?.name || '—'}</td>
                    <td>{rx.diagnosis}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '.8rem' }}>{rx.date}</td>
                    <td><span className="badge badge-teal">{rx.medicines?.length} meds</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
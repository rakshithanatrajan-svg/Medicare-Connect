import React, { useState, useEffect } from 'react';
import { patientAPI, authAPI } from '../../utils/api';

export default function Overview({ data, onNav, refresh, addToast }) {
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    if (showDoctorModal) {
      authAPI.doctors().then(setDoctors).catch(() => {});
    }
  }, [showDoctorModal]);

  const handleChangeDoctor = async () => {
    if (!selectedDoctorId) return;
    setChanging(true);
    try {
      await patientAPI.changeDoctor({ doctorId: selectedDoctorId });
      addToast('Doctor changed successfully!');
      setShowDoctorModal(false);
      refresh();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setChanging(false);
    }
  };

  if (!data) return null;

  const { profile, doctor, appointments, prescriptions, vitals, reminders } = data;

  const lastVital = vitals && vitals.length > 0 ? vitals[vitals.length - 1] : null;
  const upcoming = (appointments || []).filter(a => a.status === 'confirmed' || a.status === 'pending');
  const activeReminders = (reminders || []).filter(r => r.active);

  const stats = {
    upcomingAppointments: upcoming.length,
    activePrescriptions: (prescriptions || []).length,
    activeReminders: activeReminders.length,
    totalReports: (data.reports || []).length,
  };

  return (
    <div className="fade-up">

      {/* Change Doctor Modal */}
      {showDoctorModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
          zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            background: 'var(--surface)', borderRadius: 'var(--r-lg)',
            padding: 28, width: '100%', maxWidth: 480, boxShadow: 'var(--shadow-lg)',
          }}>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--ink)', marginBottom: 18 }}>
              👨‍⚕️ Choose Your Doctor
            </div>

            {doctors.length === 0 ? (
              <p style={{ color: 'var(--ink-300)', fontSize: '.88rem' }}>No doctors available yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                {doctors.map(d => (
                  <div
                    key={d._id}
                    onClick={() => setSelectedDoctorId(d._id)}
                    style={{
                      padding: '12px 14px',
                      border: `2px solid ${selectedDoctorId === d._id ? 'var(--teal)' : 'var(--border)'}`,
                      borderRadius: 'var(--r-md)',
                      background: selectedDoctorId === d._id ? 'var(--teal-50)' : 'var(--surface-2)',
                      cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 12,
                      transition: 'var(--tr)',
                    }}
                  >
                    <div style={{
                      width: 42, height: 42, borderRadius: '50%',
                      background: 'linear-gradient(135deg,var(--navy),var(--gold))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontWeight: 700, fontSize: '1rem', flexShrink: 0,
                    }}>
                      {d.name?.[0]}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--ink)', fontSize: '.9rem' }}>{d.name}</div>
                      <div style={{ fontSize: '.78rem', color: 'var(--ink-500)' }}>
                        {d.specialization || 'General'}{d.hospital ? ` · ${d.hospital}` : ''}
                      </div>
                    </div>
                    {selectedDoctorId === d._id && (
                      <span style={{ marginLeft: 'auto', color: 'var(--teal)', fontWeight: 700 }}>✓</span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setShowDoctorModal(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={handleChangeDoctor}
                disabled={!selectedDoctorId || changing}
              >
                {changing ? <><span className="spinner" /> Saving...</> : 'Confirm Doctor'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Welcome */}
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--ink)' }}>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'},{' '}
            {profile?.name?.split(' ')[0]}! 👋
          </h2>
          <p style={{ color: 'var(--ink-500)', fontSize: '.9rem', marginTop: 4 }}>
            {stats.upcomingAppointments === 0 && stats.activePrescriptions === 0
              ? 'Welcome! Start by booking an appointment with your doctor.'
              : "Here's your health summary."}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => onNav('appointments')}>
          📅 Book Appointment
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        {[
          { icon: '📅', value: stats.upcomingAppointments, label: 'Upcoming Visits', color: 'teal', nav: 'appointments' },
          { icon: '💊', value: stats.activePrescriptions, label: 'Active Prescriptions', color: 'navy', nav: 'prescriptions' },
          { icon: '⏰', value: stats.activeReminders, label: 'Medicine Reminders', color: 'amber', nav: 'reminders' },
          { icon: '📋', value: stats.totalReports, label: 'Uploaded Reports', color: 'green', nav: 'reports' },
        ].map((s, i) => (
          <div key={i} className={`stat-card stat-card--${s.color}`} style={{ cursor: 'pointer' }} onClick={() => onNav(s.nav)}>
            <div className="stat-card__icon">{s.icon}</div>
            <div className="stat-card__value">{s.value}</div>
            <div className="stat-card__label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Doctor Info */}
        <div className="content-card">
          <div className="content-card__header">
            <span className="content-card__title">👨‍⚕️ My Doctor</span>
            <div style={{ display: 'flex', gap: 8 }}>
              {doctor && (
                <button className="btn btn-ghost btn-sm" onClick={() => onNav('messages')}>Message</button>
              )}
              <button className="btn btn-ghost btn-sm" onClick={() => setShowDoctorModal(true)}>
                {doctor ? '🔄 Change' : '+ Choose Doctor'}
              </button>
            </div>
          </div>
          <div className="content-card__body">
            {doctor ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                  <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg,var(--navy),var(--gold))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.3rem', fontWeight: 700, flexShrink: 0 }}>
                    {doctor.name?.[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{doctor.name}</div>
                    <div style={{ fontSize: '.8rem', color: 'var(--ink-500)', marginTop: 2 }}>{doctor.specialization || 'Doctor'}</div>
                    {doctor.hospital && <div style={{ fontSize: '.78rem', color: 'var(--ink-300)', marginTop: 2 }}>{doctor.hospital}</div>}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {[
                    ['📞', doctor.phone],
                    ['🎓', doctor.qualification],
                    ['⏱️', doctor.experience ? doctor.experience + ' exp.' : null],
                    ['📋', doctor.licenseNo],
                  ].filter(([, v]) => v).map(([icon, val], i) => (
                    <div key={i} style={{ display: 'flex', gap: 6, fontSize: '.78rem', color: 'var(--ink-500)' }}>
                      <span>{icon}</span><span>{val}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <span style={{ fontSize: '2rem' }}>👨‍⚕️</span>
                <p>No doctor assigned yet.</p>
                <button className="btn btn-teal btn-sm" onClick={() => setShowDoctorModal(true)}>
                  Choose a Doctor
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Latest Vitals */}
        <div className="content-card">
          <div className="content-card__header">
            <span className="content-card__title">❤️ Latest Vitals</span>
            <button className="btn btn-ghost btn-sm" onClick={() => onNav('vitals')}>
              {lastVital ? 'Log New' : 'Add Vitals'}
            </button>
          </div>
          <div className="content-card__body">
            {lastVital ? (
              <>
                <div style={{ fontSize: '.75rem', color: 'var(--ink-300)', fontFamily: 'var(--font-mono)', marginBottom: 14 }}>
                  Recorded: {lastVital.date}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    { label: 'Blood Pressure', val: lastVital.bp, unit: 'mmHg', icon: '🩸', ok: true },
                    { label: 'Pulse', val: lastVital.pulse, unit: 'bpm', icon: '💓', ok: lastVital.pulse >= 60 && lastVital.pulse <= 100 },
                    { label: 'Weight', val: lastVital.weight, unit: 'kg', icon: '⚖️', ok: true },
                    { label: 'Blood Sugar', val: lastVital.sugar, unit: 'mg/dL', icon: '🍬', ok: lastVital.sugar < 110 },
                    { label: 'Temperature', val: lastVital.temp, unit: '°F', icon: '🌡️', ok: lastVital.temp < 99.5 },
                  ].map((v, i) => (
                    <div key={i} style={{ background: 'var(--surface-2)', borderRadius: 'var(--r-md)', padding: '10px 12px' }}>
                      <div style={{ fontSize: '.7rem', color: 'var(--ink-300)', marginBottom: 4 }}>{v.icon} {v.label}</div>
                      <div style={{ fontWeight: 700, color: v.ok ? 'var(--ink)' : 'var(--red)', fontSize: '.95rem' }}>
                        {v.val} <span style={{ fontSize: '.7rem', fontWeight: 400, color: 'var(--ink-300)' }}>{v.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <span style={{ fontSize: '2rem' }}>❤️</span>
                <p>No vitals recorded yet.</p>
                <button className="btn btn-teal btn-sm" onClick={() => onNav('vitals')}>Log Your First Vitals</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="content-card" style={{ marginBottom: 24 }}>
        <div className="content-card__header">
          <span className="content-card__title">📅 Upcoming Appointments</span>
          <button className="btn btn-ghost btn-sm" onClick={() => onNav('appointments')}>View All</button>
        </div>
        {upcoming.length === 0 ? (
          <div className="empty-state" style={{ padding: 32 }}>
            <span style={{ fontSize: '2rem' }}>📅</span>
            <p>No upcoming appointments. Book one with your doctor.</p>
            <button className="btn btn-teal btn-sm" onClick={() => onNav('appointments')}>Book Now</button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th>Date</th><th>Time</th><th>Type</th><th>Status</th><th>Notes</th></tr></thead>
              <tbody>
                {upcoming.slice(0, 3).map((a, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{a.date}</td>
                    <td>{a.time}</td>
                    <td>{a.type}</td>
                    <td><span className={`badge badge-${a.status === 'confirmed' ? 'teal' : 'amber'}`}>{a.status}</span></td>
                    <td style={{ color: 'var(--ink-500)', fontSize: '.82rem' }}>{a.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Medicine Reminders */}
      <div className="content-card" style={{ marginBottom: 24 }}>
        <div className="content-card__header">
          <span className="content-card__title">⏰ Today's Medicine Reminders</span>
          <button className="btn btn-ghost btn-sm" onClick={() => onNav('reminders')}>Manage</button>
        </div>
        <div className="content-card__body">
          {activeReminders.length === 0 ? (
            <div className="empty-state">
              <span style={{ fontSize: '2rem' }}>⏰</span>
              <p>No active reminders. Reminders are created automatically when your doctor prescribes medicine.</p>
              <button className="btn btn-ghost btn-sm" onClick={() => onNav('reminders')}>Add Manually</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {activeReminders.map((r, i) => (
                <div key={i} style={{ background: 'var(--amber-light)', border: '1px solid #f5d485', borderRadius: 'var(--r-md)', padding: '10px 14px', minWidth: 180 }}>
                  <div style={{ fontWeight: 700, color: 'var(--amber)', fontSize: '.82rem', marginBottom: 4 }}>💊 {r.medicine}</div>
                  <div style={{ fontSize: '.75rem', color: 'var(--ink-500)' }}>⏰ {r.time} · {r.frequency}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Prescriptions */}
      {(prescriptions || []).length > 0 && (
        <div className="content-card">
          <div className="content-card__header">
            <span className="content-card__title">💊 Recent Prescriptions</span>
            <button className="btn btn-ghost btn-sm" onClick={() => onNav('prescriptions')}>View All</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th>Date</th><th>Diagnosis</th><th>Medicines</th><th>Follow-up</th></tr></thead>
              <tbody>
                {[...(prescriptions || [])].reverse().slice(0, 3).map((rx, i) => (
                  <tr key={i}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '.82rem' }}>{rx.date}</td>
                    <td style={{ fontWeight: 600 }}>{rx.diagnosis}</td>
                    <td><span className="badge badge-teal">{rx.medicines?.length} medicines</span></td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '.8rem', color: 'var(--ink-300)' }}>{rx.followUp || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
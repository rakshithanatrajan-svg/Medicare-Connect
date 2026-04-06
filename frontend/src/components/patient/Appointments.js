import React, { useState } from 'react';
import { doctorAPI } from '../../utils/api';

export default function DoctorAppointments({ data, refresh, addToast }) {
  const [filter, setFilter] = useState('all');
  const appointments = data?.appointments || [];
  const patients = data?.patients || [];

  const filtered = appointments.filter(a => filter === 'all' || a.status === filter);

  const getPatientName = (id) => patients.find(p => p._id === id || p.id === id)?.name || 'Unknown Patient';

  const handleStatus = async (id, status) => {
    try {
      await doctorAPI.updateAppointment(id, { status });
      addToast(`Appointment ${status}!`);
      refresh();
    } catch (err) { addToast(err.message, 'error'); }
  };

  const statusColor = { confirmed:'teal', pending:'amber', completed:'green', cancelled:'red' };

  return (
    <div className="fade-up">
      <div style={{ display:'flex', gap:8, marginBottom:20, flexWrap:'wrap' }}>
        {['all','pending','confirmed','completed','cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`btn btn-sm ${filter===s?'btn-primary':'btn-ghost'}`}
            style={{ textTransform:'capitalize' }}>
            {s === 'all' ? `All (${appointments.length})` : `${s} (${appointments.filter(a=>a.status===s).length})`}
          </button>
        ))}
      </div>

      <div className="content-card">
        <div className="content-card__header">
          <span className="content-card__title">📅 Appointments ({filtered.length})</span>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state" style={{ padding:48 }}>
            <span style={{ fontSize:'2.5rem' }}>📅</span>
            <p>No {filter !== 'all' ? filter : ''} appointments found.</p>
          </div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th><th>Date</th><th>Time</th>
                  <th>Type</th><th>Notes</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)).map((a, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight:600 }}>{getPatientName(a.patientId)}</td>
                    <td style={{ fontFamily:'var(--font-mono)', fontSize:'.82rem' }}>{a.date}</td>
                    <td style={{ fontFamily:'var(--font-mono)', fontSize:'.82rem' }}>{a.time}</td>
                    <td>{a.type}</td>
                    <td style={{ color:'var(--ink-500)', fontSize:'.82rem', maxWidth:180 }}>{a.notes||'—'}</td>
                    <td><span className={`badge badge-${statusColor[a.status]||'navy'}`}>{a.status}</span></td>
                    <td>
                      <div style={{ display:'flex', gap:6 }}>
                        {a.status === 'pending' && (
                          <>
                            <button className="btn btn-sm" style={{ background:'var(--green-light)', color:'var(--green)', border:'1px solid #a8e8c8' }}
                              onClick={() => handleStatus(a._id, 'confirmed')}>✓ Confirm</button>
                            <button className="btn btn-sm btn-danger"
                              onClick={() => handleStatus(a._id, 'cancelled')}>✕</button>
                          </>
                        )}
                        {a.status === 'confirmed' && (
                          <button className="btn btn-sm" style={{ background:'var(--teal-50)', color:'var(--teal)', border:'1px solid var(--teal-100)' }}
                            onClick={() => handleStatus(a._id, 'completed')}>✓ Complete</button>
                        )}
                        {(a.status === 'completed' || a.status === 'cancelled') && (
                          <span style={{ fontSize:'.75rem', color:'var(--ink-300)' }}>—</span>
                        )}
                      </div>
                    </td>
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
import React, { useState } from 'react';
import { patientAPI } from '../../utils/api';

export default function Reminders({ data, refresh, addToast }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ medicine: '', time: '', frequency: 'Daily' });
  const [loading, setLoading] = useState(false);
  const reminders = data?.reminders || [];

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await patientAPI.addReminder(form);
      addToast('Medicine reminder added!');
      setShowForm(false);
      setForm({ medicine: '', time: '', frequency: 'Daily' });
      refresh();
    } catch (err) { addToast(err.message, 'error'); }
    finally { setLoading(false); }
  };

  const handleToggle = async (id, active) => {
    try {
      await patientAPI.updateReminder(id, { active: !active });
      addToast(active ? 'Reminder paused.' : 'Reminder activated!');
      refresh();
    } catch (err) { addToast(err.message, 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this reminder?')) return;
    try {
      await patientAPI.deleteReminder(id);
      addToast('Reminder deleted.');
      refresh();
    } catch (err) { addToast(err.message, 'error'); }
  };

  const active = reminders.filter(r => r.active);
  const paused = reminders.filter(r => !r.active);

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div>
          <div style={{ fontSize:'.88rem', color:'var(--ink-500)' }}>
            {active.length} active reminder{active.length !== 1 ? 's' : ''} · {paused.length} paused
          </div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Reminder'}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="content-card" style={{ marginBottom:20 }}>
          <div className="content-card__header"><span className="content-card__title">⏰ New Reminder</span></div>
          <div className="content-card__body">
            <form onSubmit={handleAdd} style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr auto', gap:16, alignItems:'end' }}>
              <div className="form-group" style={{ margin:0 }}>
                <label>Medicine Name</label>
                <input type="text" placeholder="e.g. Metformin 500mg" value={form.medicine} onChange={e=>setForm(p=>({...p,medicine:e.target.value}))} required />
              </div>
              <div className="form-group" style={{ margin:0 }}>
                <label>Reminder Time</label>
                <input type="time" value={form.time} onChange={e=>setForm(p=>({...p,time:e.target.value}))} required />
              </div>
              <div className="form-group" style={{ margin:0 }}>
                <label>Frequency</label>
                <select value={form.frequency} onChange={e=>setForm(p=>({...p,frequency:e.target.value}))}>
                  <option>Daily</option><option>Twice Daily</option><option>Thrice Daily</option><option>Weekly</option><option>As needed</option>
                </select>
              </div>
              <button type="submit" className="btn btn-teal" disabled={loading}>
                {loading ? <span className="spinner"/> : 'Save'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Active reminders */}
      {active.length > 0 && (
        <div className="content-card" style={{ marginBottom:20 }}>
          <div className="content-card__header"><span className="content-card__title">✅ Active Reminders</span></div>
          <div style={{ padding:'8px 0' }}>
            {active.map((r, i) => (
              <div key={i} style={{
                display:'flex', alignItems:'center', justifyContent:'space-between',
                padding:'14px 20px', borderBottom: i < active.length-1 ? '1px solid var(--border-light)' : 'none',
              }}>
                <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                  <div style={{ width:46, height:46, borderRadius:'50%', background:'var(--amber-light)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem', border:'2px solid #f5d485' }}>💊</div>
                  <div>
                    <div style={{ fontWeight:700, color:'var(--ink)', marginBottom:4 }}>{r.medicine}</div>
                    <div style={{ display:'flex', gap:10, fontSize:'.78rem', color:'var(--ink-500)' }}>
                      <span>⏰ {r.time}</span>
                      <span>🔄 {r.frequency}</span>
                    </div>
                  </div>
                </div>
                <div style={{ display:'flex', gap:8 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => handleToggle(r._id, r.active)}>⏸ Pause</button>
                  <button className="btn btn-sm" style={{ background:'var(--red-light)', color:'var(--red)', border:'1px solid #f5c0c0' }} onClick={() => handleDelete(r._id)}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Paused */}
      {paused.length > 0 && (
        <div className="content-card">
          <div className="content-card__header"><span className="content-card__title" style={{ color:'var(--ink-300)' }}>⏸ Paused Reminders</span></div>
          <div style={{ padding:'8px 0' }}>
            {paused.map((r, i) => (
              <div key={i} style={{
                display:'flex', alignItems:'center', justifyContent:'space-between',
                padding:'14px 20px', opacity:0.6, borderBottom: i < paused.length-1 ? '1px solid var(--border-light)' : 'none',
              }}>
                <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                  <div style={{ width:46, height:46, borderRadius:'50%', background:'var(--surface-3)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem', border:'2px solid var(--border)' }}>💊</div>
                  <div>
                    <div style={{ fontWeight:700, color:'var(--ink)' }}>{r.medicine}</div>
                    <div style={{ fontSize:'.78rem', color:'var(--ink-300)' }}>⏰ {r.time} · {r.frequency}</div>
                  </div>
                </div>
                <div style={{ display:'flex', gap:8 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => handleToggle(r._id, r.active)}>▶ Resume</button>
                  <button className="btn btn-sm" style={{ background:'var(--red-light)', color:'var(--red)', border:'1px solid #f5c0c0' }} onClick={() => handleDelete(r._id)}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {reminders.length === 0 && !showForm && (
        <div className="empty-state" style={{ paddingTop:60 }}>
          <span style={{ fontSize:'3rem' }}>⏰</span>
          <p>No medicine reminders set up yet.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Add Your First Reminder</button>
        </div>
      )}
    </div>
  );
}

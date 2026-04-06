import React, { useState } from 'react';
import { patientAPI } from '../../utils/api';

export default function Vitals({ data, refresh, addToast }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ bp: '', pulse: '', weight: '', sugar: '', temp: '' });
  const [loading, setLoading] = useState(false);
  const vitals = data?.vitals || [];

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await patientAPI.addVitals({ bp: form.bp, pulse: +form.pulse, weight: +form.weight, sugar: +form.sugar, temp: +form.temp });
      addToast('Vitals recorded!');
      setShowForm(false);
      setForm({ bp: '', pulse: '', weight: '', sugar: '', temp: '' });
      refresh();
    } catch (err) { addToast(err.message, 'error'); }
    finally { setLoading(false); }
  };

  const lastVital = vitals[vitals.length - 1];

  const vitalDef = [
    { key: 'bp', label: 'Blood Pressure', unit: 'mmHg', icon: '🩸', normal: 'Normal: <120/80', check: v => v },
    { key: 'pulse', label: 'Pulse', unit: 'bpm', icon: '💓', normal: 'Normal: 60–100', check: v => v >= 60 && v <= 100 },
    { key: 'weight', label: 'Weight', unit: 'kg', icon: '⚖️', normal: '', check: () => true },
    { key: 'sugar', label: 'Blood Sugar', unit: 'mg/dL', icon: '🍬', normal: 'Fasting: <100', check: v => v < 110 },
    { key: 'temp', label: 'Temperature', unit: '°F', icon: '🌡️', normal: 'Normal: 97–99°F', check: v => v >= 97 && v < 99.5 },
  ];

  return (
    <div className="fade-up">
      {/* Current vitals */}
      {lastVital && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:14, marginBottom:24 }}>
          {vitalDef.map(v => {
            const val = lastVital[v.key];
            const ok = v.check(val);
            return (
              <div key={v.key} className="content-card" style={{ padding:18, textAlign:'center' }}>
                <div style={{ fontSize:'1.8rem', marginBottom:6 }}>{v.icon}</div>
                <div style={{ fontFamily:'var(--font-display)', fontSize:'1.3rem', fontWeight:700, color: ok ? 'var(--ink)' : 'var(--red)', marginBottom:2 }}>{val} <span style={{ fontSize:'.7rem', fontWeight:400, color:'var(--ink-300)' }}>{v.unit}</span></div>
                <div style={{ fontSize:'.72rem', fontWeight:700, color:'var(--ink-500)', marginBottom:4 }}>{v.label}</div>
                <div style={{ fontSize:'.68rem', color: ok ? 'var(--green)' : 'var(--red)' }}>{ok ? '✅ Normal' : '⚠️ Check'}</div>
                {v.normal && <div style={{ fontSize:'.62rem', color:'var(--ink-300)', marginTop:2 }}>{v.normal}</div>}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
        <span style={{ color:'var(--ink-500)', fontSize:'.88rem' }}>{vitals.length} records</span>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Log Vitals'}
        </button>
      </div>

      {showForm && (
        <div className="content-card" style={{ marginBottom:20 }}>
          <div className="content-card__header"><span className="content-card__title">❤️ Log Today's Vitals</span></div>
          <div className="content-card__body">
            <form onSubmit={handleAdd} style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0 18px' }}>
              {[
                { key:'bp', label:'Blood Pressure (mmHg)', placeholder:'e.g. 120/80' },
                { key:'pulse', label:'Pulse (bpm)', placeholder:'e.g. 72', type:'number' },
                { key:'weight', label:'Weight (kg)', placeholder:'e.g. 65.5', type:'number', step:'0.1' },
                { key:'sugar', label:'Blood Sugar (mg/dL)', placeholder:'e.g. 95', type:'number' },
                { key:'temp', label:'Temperature (°F)', placeholder:'e.g. 98.6', type:'number', step:'0.1' },
              ].map(f => (
                <div key={f.key} className="form-group">
                  <label>{f.label}</label>
                  <input type={f.type||'text'} placeholder={f.placeholder} step={f.step} value={form[f.key]} onChange={e => setForm(p=>({...p,[f.key]:e.target.value}))} />
                </div>
              ))}
              <div style={{ display:'flex', alignItems:'flex-end', paddingBottom:18 }}>
                <button type="submit" className="btn btn-teal" disabled={loading}>
                  {loading ? <><span className="spinner"/>Saving...</> : '💾 Save Vitals'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History table */}
      <div className="content-card">
        <div className="content-card__header"><span className="content-card__title">📊 Vitals History</span></div>
        {vitals.length === 0 ? (
          <div className="empty-state" style={{ padding:48 }}><span style={{fontSize:'2.5rem'}}>📊</span><p>No vitals logged yet. Start tracking today!</p></div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table className="data-table">
              <thead><tr><th>Date</th><th>Blood Pressure</th><th>Pulse</th><th>Weight</th><th>Blood Sugar</th><th>Temp</th></tr></thead>
              <tbody>
                {[...vitals].reverse().map((v, i) => (
                  <tr key={i}>
                    <td style={{ fontFamily:'var(--font-mono)', fontSize:'.82rem', fontWeight:600 }}>{v.date}</td>
                    <td>{v.bp} mmHg</td>
                    <td style={{ color: v.pulse >= 60 && v.pulse <= 100 ? 'var(--green)' : 'var(--red)', fontWeight:600 }}>{v.pulse} bpm</td>
                    <td>{v.weight} kg</td>
                    <td style={{ color: v.sugar < 110 ? 'var(--green)' : 'var(--red)', fontWeight:600 }}>{v.sugar} mg/dL</td>
                    <td style={{ color: v.temp >= 97 && v.temp < 99.5 ? 'var(--green)' : 'var(--red)', fontWeight:600 }}>{v.temp}°F</td>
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

import React, { useState } from 'react';
import { doctorAPI } from '../../utils/api';

const EMPTY_MED = { name: '', dosage: '', frequency: 'Once daily', duration: '', timing: 'After meals' };

export default function WritePrescription({ data, refresh, addToast }) {
  const patients = data?.patients || [];
  const [form, setForm] = useState({ patientId: '', diagnosis: '', medicines: [{ ...EMPTY_MED }], notes: '', followUp: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const addMed = () => setForm(p => ({ ...p, medicines: [...p.medicines, { ...EMPTY_MED }] }));
  const removeMed = (i) => setForm(p => ({ ...p, medicines: p.medicines.filter((_, idx) => idx !== i) }));
  const updateMed = (i, k, v) => setForm(p => ({ ...p, medicines: p.medicines.map((m, idx) => idx === i ? { ...m, [k]: v } : m) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.patientId) { addToast('Please select a patient', 'error'); return; }
    if (form.medicines.some(m => !m.name)) { addToast('All medicine names required', 'error'); return; }
    setLoading(true);
    try {
      await doctorAPI.addPrescription(form);
      addToast('✅ Prescription written & reminders auto-created for patient!');
      setSuccess(true);
      setForm({ patientId: '', diagnosis: '', medicines: [{ ...EMPTY_MED }], notes: '', followUp: '' });
      refresh();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) { addToast(err.message, 'error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fade-up" style={{ maxWidth: 820 }}>
      {success && (
        <div style={{ background:'var(--green-light)', border:'1px solid #a8e8c8', borderRadius:'var(--r-md)', padding:'14px 20px', marginBottom:20, display:'flex', alignItems:'center', gap:10, fontWeight:700, color:'var(--green)' }}>
          ✅ Prescription saved! Medicine reminders have been automatically created for the patient.
        </div>
      )}

      <div className="content-card">
        <div className="content-card__header">
          <span className="content-card__title">📝 Write Prescription</span>
          <span style={{ fontSize:'.75rem', color:'var(--ink-300)', fontFamily:'var(--font-mono)' }}>
            {new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}
          </span>
        </div>
        <div className="content-card__body">
          <form onSubmit={handleSubmit}>
            {/* Patient & Diagnosis */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 20px', marginBottom:4 }}>
              <div className="form-group">
                <label>Select Patient *</label>
                <select value={form.patientId} onChange={e => setForm(p => ({ ...p, patientId: e.target.value }))} required>
                  <option value="">— Choose patient —</option>
                  {patients.map(p => <option key={p._id} value={p._id}>{p.name} ({p.email})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Follow-up Date</label>
                <input type="date" value={form.followUp} onChange={e => setForm(p => ({ ...p, followUp: e.target.value }))} min={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="form-group" style={{ gridColumn:'1/-1' }}>
                <label>Diagnosis / Condition *</label>
                <input type="text" placeholder="e.g. Acute upper respiratory infection, Type 2 Diabetes" value={form.diagnosis} onChange={e => setForm(p => ({ ...p, diagnosis: e.target.value }))} required />
              </div>
            </div>

            {/* Medicines */}
            <div style={{ marginBottom:20 }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
                <span style={{ fontSize:'.78rem', fontWeight:700, color:'var(--ink-500)', textTransform:'uppercase', letterSpacing:'.06em' }}>
                  💊 Medicines ({form.medicines.length})
                </span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={addMed}>+ Add Medicine</button>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {form.medicines.map((m, i) => (
                  <div key={i} style={{ background:'var(--surface-2)', border:'1px solid var(--border)', borderRadius:'var(--r-md)', padding:'16px' }}>
                    <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr 1fr auto', gap:10, alignItems:'end' }}>
                      <div className="form-group" style={{ margin:0 }}>
                        <label>Medicine Name *</label>
                        <input type="text" placeholder="e.g. Metformin 500mg" value={m.name} onChange={e => updateMed(i,'name',e.target.value)} required />
                      </div>
                      <div className="form-group" style={{ margin:0 }}>
                        <label>Dosage</label>
                        <input type="text" placeholder="1 tablet" value={m.dosage} onChange={e => updateMed(i,'dosage',e.target.value)} />
                      </div>
                      <div className="form-group" style={{ margin:0 }}>
                        <label>Frequency</label>
                        <select value={m.frequency} onChange={e => updateMed(i,'frequency',e.target.value)}>
                          <option>Once daily</option><option>Twice daily</option>
                          <option>Thrice daily</option><option>Every 8 hours</option>
                          <option>Every 12 hours</option><option>As needed</option>
                          <option>Weekly</option>
                        </select>
                      </div>
                      <div className="form-group" style={{ margin:0 }}>
                        <label>Duration</label>
                        <input type="text" placeholder="5 days" value={m.duration} onChange={e => updateMed(i,'duration',e.target.value)} />
                      </div>
                      <div className="form-group" style={{ margin:0 }}>
                        <label>Timing</label>
                        <select value={m.timing} onChange={e => updateMed(i,'timing',e.target.value)}>
                          <option>After meals</option><option>Before meals</option>
                          <option>Morning</option><option>Afternoon</option>
                          <option>Evening</option><option>Night</option>
                          <option>Empty stomach</option>
                        </select>
                      </div>
                      {form.medicines.length > 1 && (
                        <button type="button" style={{ background:'var(--red-light)', color:'var(--red)', border:'1px solid #f5c0c0', borderRadius:'var(--r-sm)', padding:'8px 10px', alignSelf:'flex-end', marginBottom:0, cursor:'pointer', fontSize:'.9rem' }}
                          onClick={() => removeMed(i)}>✕</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="form-group">
              <label>Doctor's Notes / Instructions</label>
              <textarea placeholder="Rest well, drink warm fluids, avoid cold food, etc." value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} style={{ minHeight:90 }} />
            </div>

            {/* Preview */}
            {form.patientId && form.diagnosis && (
              <div style={{ background:'var(--surface-2)', border:'1px solid var(--border)', borderRadius:'var(--r-md)', padding:'14px 18px', marginBottom:18 }}>
                <div style={{ fontSize:'.72rem', fontWeight:700, color:'var(--ink-300)', textTransform:'uppercase', letterSpacing:'.06em', marginBottom:8 }}>Preview</div>
                <div style={{ fontSize:'.86rem', color:'var(--ink-500)' }}>
                  Patient: <strong style={{ color:'var(--ink)' }}>{patients.find(p=>p._id===form.patientId
)?.name}</strong> ·
                  Diagnosis: <strong style={{ color:'var(--ink)' }}>{form.diagnosis}</strong> ·
                  Medicines: <strong style={{ color:'var(--teal)' }}>{form.medicines.filter(m=>m.name).length}</strong>
                </div>
                <div style={{ fontSize:'.78rem', color:'var(--amber)', marginTop:6 }}>
                  ⏰ Medicine reminders will be auto-created for the patient.
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ minWidth:200 }}>
              {loading ? <><span className="spinner"/>Saving...</> : '💾 Save Prescription'}
            </button>
          </form>
        </div>
      </div>

      {/* Recent prescriptions */}
      {(data?.prescriptions || []).length > 0 && (
        <div className="content-card" style={{ marginTop:24 }}>
          <div className="content-card__header"><span className="content-card__title">📋 Recent Prescriptions</span></div>
          <div style={{ overflowX:'auto' }}>
            <table className="data-table">
              <thead><tr><th>Patient</th><th>Diagnosis</th><th>Date</th><th>Medicines</th><th>Follow-up</th></tr></thead>
              <tbody>
                {[...(data?.prescriptions||[])].reverse().slice(0,5).map((rx,i)=>(
                  <tr key={i}>
                    <td style={{ fontWeight:600 }}>{(data?.patients||[]).find(p=>p._id===rx.patientId)?.name||'—'}</td>
                    <td style={{ maxWidth:200 }}>{rx.diagnosis}</td>
                    <td style={{ fontFamily:'var(--font-mono)', fontSize:'.8rem' }}>{rx.date}</td>
                    <td><span className="badge badge-teal">{rx.medicines?.length} meds</span></td>
                    <td style={{ fontFamily:'var(--font-mono)', fontSize:'.8rem', color:'var(--ink-300)' }}>{rx.followUp||'—'}</td>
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

import React, { useState, useEffect } from 'react';
import { doctorAPI, uploadAPI } from '../../utils/api';

export default function PatientDetail({ patient, onBack, addToast }) {
  const [detail, setDetail] = useState(null);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    doctorAPI.patient(patient._id).then(setDetail).catch(() => {});
  }, [patient._id]);

  if (!detail) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:60 }}><div className="spinner spinner-dark" style={{ width:28,height:28 }}/></div>;

  const { vitals, prescriptions, appointments, reports, reminders } = detail;

  return (
    <div className="fade-up">
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
        <button className="btn btn-ghost btn-sm" onClick={onBack}>← Back</button>
        <div style={{ width:44, height:44, borderRadius:'50%', background:'linear-gradient(135deg,var(--teal),var(--navy))', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'1.1rem' }}>{patient.name?.[0]}</div>
        <div>
          <div style={{ fontWeight:700, fontSize:'1.1rem', color:'var(--ink)' }}>{patient.name}</div>
          <div style={{ fontSize:'.78rem', color:'var(--ink-500)' }}>{patient.email} · {patient.phone}</div>
        </div>
        <div style={{ marginLeft:'auto', display:'flex', gap:8 }}>
          <span className="badge badge-teal">{patient.bloodGroup||'—'}</span>
          <span className="badge badge-navy">{patient.gender||'—'}</span>
        </div>
      </div>

      <div style={{ display:'flex', gap:6, marginBottom:20, borderBottom:'1px solid var(--border-light)', paddingBottom:12 }}>
        {['overview','vitals','prescriptions','reports','reminders'].map(t => (
          <button key={t} onClick={()=>setTab(t)}
            style={{ padding:'7px 16px', borderRadius:'var(--r-md)', border:'none', background: tab===t?'var(--navy)':'transparent', color: tab===t?'white':'var(--ink-500)', fontWeight:600, fontSize:'.82rem', textTransform:'capitalize', transition:'var(--tr)' }}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          <div className="content-card">
            <div className="content-card__header"><span className="content-card__title">👤 Patient Info</span></div>
            <div className="content-card__body">
              {[['Full Name', patient.name],['Email', patient.email],['Phone', patient.phone],['DOB', patient.dob],['Gender', patient.gender],['Blood Group', patient.bloodGroup],['Address', patient.address||'—'],['Emergency Contact', patient.emergencyContact||'—']].map(([k,v],i)=>(
                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom: i<7?'1px solid var(--border-light)':'none', fontSize:'.86rem' }}>
                  <span style={{ color:'var(--ink-500)', fontWeight:500 }}>{k}</span>
                  <span style={{ color:'var(--ink)', fontWeight:600, textAlign:'right', maxWidth:200 }}>{v||'—'}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="content-card">
            <div className="content-card__header"><span className="content-card__title">📊 Health Summary</span></div>
            <div className="content-card__body">
              {vitals?.length > 0 ? (() => { const lv = vitals[vitals.length-1]; return (
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                  {[['🩸 BP', lv.bp+' mmHg'],['💓 Pulse', lv.pulse+' bpm'],['⚖️ Weight', lv.weight+' kg'],['🍬 Sugar', lv.sugar+' mg/dL'],['🌡️ Temp', lv.temp+'°F']].map(([k,v],i)=>(
                    <div key={i} style={{ background:'var(--surface-2)', borderRadius:'var(--r-md)', padding:'10px 12px' }}>
                      <div style={{ fontSize:'.7rem', color:'var(--ink-300)' }}>{k}</div>
                      <div style={{ fontWeight:700, color:'var(--ink)' }}>{v}</div>
                    </div>
                  ))}
                </div>
              ); })() : <div className="empty-state"><p>No vitals recorded.</p></div>}
            </div>
          </div>
        </div>
      )}

      {tab === 'vitals' && (
        <div className="content-card">
          <div className="content-card__header"><span className="content-card__title">❤️ Vitals History</span></div>
          {!vitals?.length ? <div className="empty-state" style={{padding:32}}><p>No vitals.</p></div> : (
            <table className="data-table">
              <thead><tr><th>Date</th><th>BP</th><th>Pulse</th><th>Weight</th><th>Sugar</th><th>Temp</th></tr></thead>
              <tbody>
                {[...vitals].reverse().map((v,i)=>(
                  <tr key={i}>
                    <td style={{fontFamily:'var(--font-mono)',fontSize:'.8rem'}}>{v.date}</td>
                    <td>{v.bp}</td><td>{v.pulse}</td><td>{v.weight}</td><td>{v.sugar}</td><td>{v.temp}°F</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'prescriptions' && (
        <div className="content-card">
          <div className="content-card__header"><span className="content-card__title">💊 Prescriptions</span></div>
          {!prescriptions?.length ? <div className="empty-state" style={{padding:32}}><p>No prescriptions.</p></div> : (
            prescriptions.map((rx,i)=>(
              <div key={i} style={{ padding:'16px 20px', borderBottom:'1px solid var(--border-light)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10 }}>
                  <span style={{ fontWeight:700, color:'var(--ink)' }}>{rx.diagnosis}</span>
                  <span style={{ fontFamily:'var(--font-mono)', fontSize:'.75rem', color:'var(--ink-300)' }}>{rx.date}</span>
                </div>
                {rx.medicines?.map((m,j)=>(
                  <div key={j} style={{ fontSize:'.82rem', color:'var(--ink-500)', marginBottom:3 }}>💊 {m.name} — {m.dosage}, {m.frequency}, {m.duration}</div>
                ))}
                {rx.notes && <div style={{ fontSize:'.8rem', color:'var(--ink-300)', marginTop:6, fontStyle:'italic' }}>📝 {rx.notes}</div>}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'reports' && (
        <div className="content-card">
          <div className="content-card__header"><span className="content-card__title">📋 Uploaded Reports</span></div>
          {!reports?.length ? <div className="empty-state" style={{padding:32}}><p>No reports uploaded.</p></div> : (
            <table className="data-table">
              <thead><tr><th>File</th><th>Type</th><th>Notes</th><th>Uploaded</th><th>Download</th></tr></thead>
              <tbody>
                {reports.map((r,i)=>(
                  <tr key={i}>
                    <td style={{fontWeight:600,fontSize:'.84rem'}}>{r.fileName}</td>
                    <td><span className="badge badge-teal">{r.reportType}</span></td>
                    <td style={{fontSize:'.8rem',color:'var(--ink-500)'}}>{r.notes||'—'}</td>
                    <td style={{fontFamily:'var(--font-mono)',fontSize:'.75rem',color:'var(--ink-300)'}}>{new Date(r.uploadedAt).toLocaleDateString()}</td>
                    <td><a href={uploadAPI.downloadUrl(r._id)} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">⬇</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'reminders' && (
        <div className="content-card">
          <div className="content-card__header"><span className="content-card__title">⏰ Medicine Reminders</span></div>
          {!reminders?.length ? <div className="empty-state" style={{padding:32}}><p>No reminders set.</p></div> : (
            <div style={{ padding:'8px 0' }}>
              {reminders.map((r,i)=>(
                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'12px 20px', borderBottom: i<reminders.length-1?'1px solid var(--border-light)':'none', alignItems:'center' }}>
                  <div>
                    <div style={{ fontWeight:600 }}>💊 {r.medicine}</div>
                    <div style={{ fontSize:'.78rem', color:'var(--ink-500)' }}>⏰ {r.time} · {r.frequency}</div>
                  </div>
                  <span className={`badge badge-${r.active?'green':'amber'}`}>{r.active?'Active':'Paused'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

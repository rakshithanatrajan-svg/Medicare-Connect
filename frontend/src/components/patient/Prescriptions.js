import React, { useState } from 'react';

export default function Prescriptions({ data }) {
  const [selected, setSelected] = useState(null);
  const prescriptions = data?.prescriptions || [];

  const rx = selected || prescriptions[0];

  return (
    <div className="fade-up" style={{ display:'grid', gridTemplateColumns:'280px 1fr', gap:20, alignItems:'start' }}>
      {/* List */}
      <div className="content-card">
        <div className="content-card__header"><span className="content-card__title">💊 Prescriptions</span></div>
        {prescriptions.length === 0 ? (
          <div className="empty-state" style={{padding:32}}><p>No prescriptions yet.</p></div>
        ) : (
          <div style={{ padding:'8px' }}>
            {prescriptions.map((p, i) => (
              <button key={i}
                onClick={() => setSelected(p)}
                style={{
                  width:'100%', textAlign:'left', padding:'12px 14px',
                  borderRadius:'var(--r-md)', border:'none',
                  background: rx?._id === p._id ? 'var(--teal-50)' : 'none',
                  borderLeft: rx?._id === p._id ? '3px solid var(--teal)' : '3px solid transparent',
                  display:'flex', flexDirection:'column', gap:4, transition:'var(--tr)',
                }}
              >
                <span style={{ fontWeight:700, fontSize:'.86rem', color:'var(--ink)' }}>{p.diagnosis}</span>
                <span style={{ fontSize:'.75rem', color:'var(--ink-300)', fontFamily:'var(--font-mono)' }}>{p.date}</span>
                <span className="badge badge-teal" style={{ alignSelf:'flex-start', marginTop:2 }}>{p.medicines?.length} medicines</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Detail */}
      {rx && (
        <div className="content-card">
          <div className="content-card__header">
            <span className="content-card__title">📄 Prescription Details</span>
            <span style={{ fontSize:'.75rem', color:'var(--ink-300)', fontFamily:'var(--font-mono)' }}>{rx.date}</span>
          </div>
          <div className="content-card__body">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:22 }}>
              <div style={{ background:'var(--teal-50)', borderRadius:'var(--r-md)', padding:'14px', border:'1px solid var(--teal-100)' }}>
                <div style={{ fontSize:'.7rem', color:'var(--teal)', fontWeight:700, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:6 }}>Diagnosis</div>
                <div style={{ fontWeight:700, color:'var(--ink)', fontSize:'.9rem' }}>{rx.diagnosis}</div>
              </div>
              {rx.followUp && (
                <div style={{ background:'var(--amber-light)', borderRadius:'var(--r-md)', padding:'14px', border:'1px solid #f5d485' }}>
                  <div style={{ fontSize:'.7rem', color:'var(--amber)', fontWeight:700, textTransform:'uppercase', letterSpacing:'.06em', marginBottom:6 }}>Follow-up Date</div>
                  <div style={{ fontWeight:700, color:'var(--ink)', fontSize:'.9rem' }}>{rx.followUp}</div>
                </div>
              )}
            </div>

            <h4 style={{ fontFamily:'var(--font-body)', fontWeight:700, fontSize:'.82rem', color:'var(--ink-500)', textTransform:'uppercase', letterSpacing:'.06em', marginBottom:12 }}>Medicines Prescribed</h4>
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:20 }}>
              {rx.medicines?.map((m, i) => (
                <div key={i} style={{ background:'var(--surface-2)', borderRadius:'var(--r-md)', padding:'14px 16px', display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:8, border:'1px solid var(--border-light)' }}>
                  <div>
                    <div style={{ fontSize:'.68rem', color:'var(--ink-300)', fontWeight:700, textTransform:'uppercase' }}>Medicine</div>
                    <div style={{ fontWeight:700, color:'var(--ink)', marginTop:3 }}>{m.name}</div>
                  </div>
                  <div>
                    <div style={{ fontSize:'.68rem', color:'var(--ink-300)', fontWeight:700, textTransform:'uppercase' }}>Dosage</div>
                    <div style={{ color:'var(--ink)', marginTop:3 }}>{m.dosage}</div>
                  </div>
                  <div>
                    <div style={{ fontSize:'.68rem', color:'var(--ink-300)', fontWeight:700, textTransform:'uppercase' }}>Frequency</div>
                    <div style={{ color:'var(--ink)', marginTop:3 }}>{m.frequency}</div>
                  </div>
                  <div>
                    <div style={{ fontSize:'.68rem', color:'var(--ink-300)', fontWeight:700, textTransform:'uppercase' }}>Duration · Timing</div>
                    <div style={{ color:'var(--ink)', marginTop:3 }}>{m.duration} · {m.timing}</div>
                  </div>
                </div>
              ))}
            </div>

            {rx.notes && (
              <div style={{ background:'var(--green-light)', borderRadius:'var(--r-md)', padding:'14px 16px', border:'1px solid #a8e8c8' }}>
                <div style={{ fontSize:'.7rem', color:'var(--green)', fontWeight:700, textTransform:'uppercase', marginBottom:6 }}>📝 Doctor's Notes</div>
                <div style={{ color:'var(--ink)', fontSize:'.88rem' }}>{rx.notes}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

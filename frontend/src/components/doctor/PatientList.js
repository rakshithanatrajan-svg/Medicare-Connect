import React, { useState } from 'react';

export default function PatientList({ data, onViewPatient }) {
  const [search, setSearch] = useState('');
  const patients = (data?.patients || []).filter(p =>
    !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fade-up">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <input type="text" placeholder="🔍 Search patients by name or email..." value={search} onChange={e=>setSearch(e.target.value)}
          style={{ padding:'10px 14px', border:'1.5px solid var(--border)', borderRadius:'var(--r-md)', width:320, fontSize:'.9rem', outline:'none' }} />
        <span style={{ color:'var(--ink-500)', fontSize:'.88rem' }}>{patients.length} patient{patients.length !== 1 ? 's' : ''}</span>
      </div>

      {patients.length === 0 ? (
        <div className="empty-state" style={{ paddingTop:60 }}><span style={{ fontSize:'2.5rem' }}>👥</span><p>No patients found.</p></div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(320px, 1fr))', gap:16 }}>
          {patients.map((p, i) => (
            <div key={i} className="content-card" style={{ padding:0, cursor:'pointer', transition:'var(--tr)' }} onClick={() => onViewPatient(p)}>
              <div style={{ padding:'18px 20px', borderBottom:'1px solid var(--border-light)', display:'flex', alignItems:'center', gap:14 }}>
                <div style={{ width:48, height:48, borderRadius:'50%', background:'linear-gradient(135deg,var(--teal),var(--navy))', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'1.2rem', flexShrink:0 }}>{p.name?.[0]}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:700, color:'var(--ink)' }}>{p.name}</div>
                  <div style={{ fontSize:'.78rem', color:'var(--ink-500)', marginTop:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.email}</div>
                </div>
                <span className="badge badge-teal">{p.bloodGroup||'—'}</span>
              </div>
              <div style={{ padding:'12px 20px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                {[['📞', p.phone||'—'], ['🎂', p.dob||'—'], ['⚧', p.gender||'—'], ['📅', p.lastVisit||'No visits']].map(([icon,val],j)=>(
                  <div key={j} style={{ fontSize:'.75rem', color:'var(--ink-500)', display:'flex', gap:5 }}><span>{icon}</span><span>{val}</span></div>
                ))}
              </div>
              <div style={{ padding:'10px 20px', borderTop:'1px solid var(--border-light)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ fontSize:'.75rem', color:'var(--ink-300)' }}>{p.appointmentCount||0} visits</span>
                <span style={{ fontSize:'.8rem', fontWeight:700, color:'var(--teal)' }}>View Details →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

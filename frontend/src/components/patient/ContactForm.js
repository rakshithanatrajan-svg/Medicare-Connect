import React, { useState } from 'react';
import { patientAPI } from '../../utils/api';

export default function ContactForm({ addToast }) {
  const [tab, setTab] = useState('contact');
  const [contact, setContact] = useState({ fullName:'', email:'', category:'', subject:'', message:'' });
  const [volunteer, setVolunteer] = useState({ fullName:'', email:'', phone:'', profession:'', skills:'', availability:'', motivation:'' });
  const [loading, setLoading] = useState(false);
  const [refId, setRefId] = useState('');
  const [volId, setVolId] = useState('');

  const handleContact = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const r = await patientAPI.contact(contact);
      setRefId(r.refId);
      addToast('Message sent successfully!');
      setContact({ fullName:'', email:'', category:'', subject:'', message:'' });
    } catch (err) { addToast(err.message, 'error'); }
    finally { setLoading(false); }
  };

  const handleVolunteer = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const r = await patientAPI.volunteer(volunteer);
      setVolId(r.volId);
      addToast('Volunteer application submitted!');
      setVolunteer({ fullName:'', email:'', phone:'', profession:'', skills:'', availability:'', motivation:'' });
    } catch (err) { addToast(err.message, 'error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fade-up" style={{ maxWidth:700, margin:'0 auto' }}>
      <div style={{ display:'flex', background:'var(--surface-3)', borderRadius:'var(--r-md)', padding:4, marginBottom:24, width:'fit-content' }}>
        <button className={`btn btn-sm ${tab==='contact'?'btn-teal':'btn-ghost'}`} onClick={()=>setTab('contact')}>📞 Contact Us</button>
        <button className={`btn btn-sm ${tab==='volunteer'?'btn-teal':'btn-ghost'}`} onClick={()=>setTab('volunteer')}>🤝 Volunteer</button>
      </div>

      {tab === 'contact' && (
        <div className="content-card">
          <div className="content-card__header"><span className="content-card__title">📞 Contact & General Inquiry</span></div>
          <div className="content-card__body">
            {refId && <div style={{ background:'var(--green-light)', border:'1px solid #a8e8c8', borderRadius:'var(--r-md)', padding:'14px 18px', marginBottom:18, fontWeight:600, color:'var(--green)' }}>✅ Message sent! Reference ID: <span style={{ fontFamily:'var(--font-mono)' }}>{refId}</span></div>}
            <form onSubmit={handleContact} style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 18px' }}>
              <div className="form-group">
                <label>Full Name *</label>
                <input type="text" value={contact.fullName} onChange={e=>setContact(p=>({...p,fullName:e.target.value}))} required placeholder="Your name" />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input type="email" value={contact.email} onChange={e=>setContact(p=>({...p,email:e.target.value}))} required placeholder="you@example.com" />
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select value={contact.category} onChange={e=>setContact(p=>({...p,category:e.target.value}))} required>
                  <option value="">Select category</option>
                  <option>Partnership / Collaboration</option>
                  <option>Media & Press</option>
                  <option>Donation / Funding</option>
                  <option>Technical Support</option>
                  <option>Feedback / Suggestion</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Subject *</label>
                <input type="text" value={contact.subject} onChange={e=>setContact(p=>({...p,subject:e.target.value}))} required placeholder="Brief subject" />
              </div>
              <div className="form-group" style={{ gridColumn:'1/-1' }}>
                <label>Message *</label>
                <textarea value={contact.message} onChange={e=>setContact(p=>({...p,message:e.target.value}))} required placeholder="Write your message here..." style={{ minHeight:120 }} />
              </div>
              <div style={{ gridColumn:'1/-1' }}>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <><span className="spinner"/>Sending...</> : '📤 Send Message'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tab === 'volunteer' && (
        <div className="content-card">
          <div className="content-card__header"><span className="content-card__title">🤝 Volunteer Registration</span></div>
          <div className="content-card__body">
            {volId && <div style={{ background:'var(--green-light)', border:'1px solid #a8e8c8', borderRadius:'var(--r-md)', padding:'14px 18px', marginBottom:18, fontWeight:600, color:'var(--green)' }}>✅ Application submitted! Volunteer ID: <span style={{ fontFamily:'var(--font-mono)' }}>{volId}</span></div>}
            <form onSubmit={handleVolunteer} style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 18px' }}>
              {[
                { key:'fullName', label:'Full Name *', placeholder:'Your name', required:true },
                { key:'email', label:'Email *', type:'email', placeholder:'you@example.com', required:true },
                { key:'phone', label:'Phone', placeholder:'+91 XXXXX XXXXX' },
                { key:'profession', label:'Profession *', placeholder:'e.g. Nurse, Counselor', required:true },
                { key:'skills', label:'Skills', placeholder:'e.g. First Aid, Counseling', gridCol:false },
                { key:'availability', label:'Availability', placeholder:'e.g. Weekends, Evenings' },
              ].map(f => (
                <div key={f.key} className="form-group" style={f.gridCol === false ? { gridColumn:'1/-1' } : {}}>
                  <label>{f.label}</label>
                  <input type={f.type||'text'} placeholder={f.placeholder} required={f.required} value={volunteer[f.key]} onChange={e=>setVolunteer(p=>({...p,[f.key]:e.target.value}))} />
                </div>
              ))}
              <div className="form-group" style={{ gridColumn:'1/-1' }}>
                <label>Why do you want to volunteer?</label>
                <textarea value={volunteer.motivation} onChange={e=>setVolunteer(p=>({...p,motivation:e.target.value}))} placeholder="Share your motivation..." style={{ minHeight:100 }} />
              </div>
              <div style={{ gridColumn:'1/-1' }}>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <><span className="spinner"/>Submitting...</> : '🤝 Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

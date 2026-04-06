import React, { useState } from 'react';
import { patientAPI, doctorAPI } from '../utils/api';

export default function ProfileModal({ user, data, onClose, addToast, refresh }) {
  const isDoctor = user.role === 'doctor';
  const profile = data?.profile || user;

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    phone: profile?.phone || '',
    address: profile?.address || '',
    emergencyContact: profile?.emergencyContact || '',
    hospital: profile?.hospital || '',
    experience: profile?.experience || '',
  });

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    try {
      if (isDoctor) {
        await doctorAPI.updateProfile({ phone: form.phone, hospital: form.hospital, experience: form.experience });
      } else {
        await patientAPI.updateProfile({ phone: form.phone, address: form.address, emergencyContact: form.emergencyContact });
      }
      addToast('Profile updated successfully!');
      setEditing(false);
      refresh();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
      zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: 'var(--surface)', borderRadius: 'var(--r-lg)',
        padding: 28, width: '100%', maxWidth: 500,
        boxShadow: 'var(--shadow-lg)', maxHeight: '90vh', overflowY: 'auto',
      }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: isDoctor
              ? 'linear-gradient(135deg,var(--navy),var(--gold))'
              : 'linear-gradient(135deg,var(--teal),var(--navy))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: '1.5rem', fontWeight: 700, flexShrink: 0,
          }}>
            {profile?.name?.[0]}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--ink)' }}>{profile?.name}</div>
            <div style={{ fontSize: '.8rem', color: 'var(--ink-500)', marginTop: 2 }}>
              {isDoctor ? (profile?.specialization || 'Doctor') : 'Patient'}
            </div>
            <div style={{ fontSize: '.75rem', color: 'var(--ink-300)', marginTop: 2 }}>{profile?.email}</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: 'var(--ink-300)' }}>✕</button>
        </div>

        {/* Read-only fields */}
        <div style={{ background: 'var(--surface-2)', borderRadius: 'var(--r-md)', padding: '14px 16px', marginBottom: 16 }}>
          <div style={{ fontSize: '.72rem', fontWeight: 700, color: 'var(--ink-300)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 10 }}>Account Info</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              ['📧 Email', profile?.email],
              ['🎭 Role', user.role === 'doctor' ? 'Doctor' : 'Patient'],
              isDoctor && ['🎓 Qualification', profile?.qualification],
              isDoctor && ['📋 License No.', profile?.licenseNo],
              !isDoctor && ['🩸 Blood Group', profile?.bloodGroup],
              !isDoctor && ['🎂 Date of Birth', profile?.dob],
              !isDoctor && ['⚧ Gender', profile?.gender],
            ].filter(Boolean).filter(([, v]) => v).map(([label, val], i) => (
              <div key={i}>
                <div style={{ fontSize: '.7rem', color: 'var(--ink-300)', marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: '.84rem', fontWeight: 600, color: 'var(--ink)' }}>{val}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Editable fields */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: '.72rem', fontWeight: 700, color: 'var(--ink-300)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 10 }}>
            Editable Info
            {!editing && (
              <button onClick={() => setEditing(true)} style={{ marginLeft: 10, background: 'none', border: 'none', color: 'var(--teal)', fontWeight: 700, fontSize: '.72rem', cursor: 'pointer' }}>
                ✏️ Edit
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: '.78rem', color: 'var(--ink-500)', display: 'block', marginBottom: 4 }}>📞 Phone Number</label>
              {editing ? (
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => setF('phone', e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--teal)', borderRadius: 'var(--r-md)', fontSize: '.88rem', outline: 'none', boxSizing: 'border-box' }}
                />
              ) : (
                <div style={{ fontSize: '.88rem', color: 'var(--ink)', fontWeight: 600 }}>{profile?.phone || '—'}</div>
              )}
            </div>

            {!isDoctor && (
              <>
                <div>
                  <label style={{ fontSize: '.78rem', color: 'var(--ink-500)', display: 'block', marginBottom: 4 }}>🏠 Address</label>
                  {editing ? (
                    <input
                      type="text"
                      value={form.address}
                      onChange={e => setF('address', e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--teal)', borderRadius: 'var(--r-md)', fontSize: '.88rem', outline: 'none', boxSizing: 'border-box' }}
                    />
                  ) : (
                    <div style={{ fontSize: '.88rem', color: 'var(--ink)', fontWeight: 600 }}>{profile?.address || '—'}</div>
                  )}
                </div>
                <div>
                  <label style={{ fontSize: '.78rem', color: 'var(--ink-500)', display: 'block', marginBottom: 4 }}>🆘 Emergency Contact</label>
                  {editing ? (
                    <input
                      type="text"
                      value={form.emergencyContact}
                      onChange={e => setF('emergencyContact', e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--teal)', borderRadius: 'var(--r-md)', fontSize: '.88rem', outline: 'none', boxSizing: 'border-box' }}
                    />
                  ) : (
                    <div style={{ fontSize: '.88rem', color: 'var(--ink)', fontWeight: 600 }}>{profile?.emergencyContact || '—'}</div>
                  )}
                </div>
              </>
            )}

            {isDoctor && (
              <>
                <div>
                  <label style={{ fontSize: '.78rem', color: 'var(--ink-500)', display: 'block', marginBottom: 4 }}>🏥 Hospital / Clinic</label>
                  {editing ? (
                    <input
                      type="text"
                      value={form.hospital}
                      onChange={e => setF('hospital', e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--teal)', borderRadius: 'var(--r-md)', fontSize: '.88rem', outline: 'none', boxSizing: 'border-box' }}
                    />
                  ) : (
                    <div style={{ fontSize: '.88rem', color: 'var(--ink)', fontWeight: 600 }}>{profile?.hospital || '—'}</div>
                  )}
                </div>
                <div>
                  <label style={{ fontSize: '.78rem', color: 'var(--ink-500)', display: 'block', marginBottom: 4 }}>⏱️ Years of Experience</label>
                  {editing ? (
                    <input
                      type="text"
                      value={form.experience}
                      onChange={e => setF('experience', e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--teal)', borderRadius: 'var(--r-md)', fontSize: '.88rem', outline: 'none', boxSizing: 'border-box' }}
                    />
                  ) : (
                    <div style={{ fontSize: '.88rem', color: 'var(--ink)', fontWeight: 600 }}>{profile?.experience || '—'}</div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          {editing ? (
            <>
              <button className="btn btn-ghost" onClick={() => setEditing(false)} disabled={saving}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <><span className="spinner" /> Saving...</> : '💾 Save Changes'}
              </button>
            </>
          ) : (
            <button className="btn btn-ghost" onClick={onClose}>Close</button>
          )}
        </div>
      </div>
    </div>
  );
}
import React from 'react';
export default function Toast({ message, type = 'success', onClose }) {
  return (
    <div className={`toast toast-${type}`} style={{ display:'flex', alignItems:'center', gap:10 }}>
      <span>{type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
      <span style={{ flex:1 }}>{message}</span>
      <button onClick={onClose} style={{ background:'none', border:'none', color:'inherit', fontSize:'1rem', opacity:.7, cursor:'pointer' }}>✕</button>
    </div>
  );
}

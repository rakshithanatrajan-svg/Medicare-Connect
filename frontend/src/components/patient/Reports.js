import React, { useState, useRef, useEffect } from 'react';
import { uploadAPI } from '../../utils/api';

const TYPES = ['Blood Test', 'X-Ray', 'MRI', 'CT Scan', 'ECG', 'Ultrasound', 'Urine Test', 'General'];

export default function Reports({ addToast }) {
  const [reports, setReports] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [form, setForm] = useState({ reportType: 'General', notes: '' });
  const [file, setFile] = useState(null);
  const fileRef = useRef();

  const fetchReports = async () => {
    try { setReports(await uploadAPI.reports()); } catch {}
  };

  useEffect(() => { fetchReports(); }, []);

  const handleFile = (f) => {
    if (!f) return;
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(f.type)) { addToast('Only PDF, JPG, PNG, DOC files allowed', 'error'); return; }
    if (f.size > 10 * 1024 * 1024) { addToast('File must be under 10MB', 'error'); return; }
    setFile(f);
  };

  const handleUpload = async () => {
    if (!file) { addToast('Please select a file', 'error'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('reportType', form.reportType);
      fd.append('notes', form.notes);
      await uploadAPI.uploadReport(fd);
      addToast('Report uploaded successfully! 📋');
      setFile(null);
      setForm({ reportType: 'General', notes: '' });
      fetchReports();
    } catch (err) { addToast(err.message, 'error'); }
    finally { setUploading(false); }
  };

  const fileIcon = (type) => {
    if (type?.includes('pdf')) return '📄';
    if (type?.includes('image')) return '🖼️';
    return '📋';
  };

  const formatSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="fade-up">
      {/* Upload area */}
      <div className="content-card" style={{ marginBottom:24 }}>
        <div className="content-card__header"><span className="content-card__title">📤 Upload Medical Report</span></div>
        <div className="content-card__body">
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
            onClick={() => fileRef.current?.click()}
            style={{
              border: `2px dashed ${dragOver ? 'var(--teal)' : 'var(--border)'}`,
              borderRadius: 'var(--r-lg)', padding: '40px 24px',
              textAlign: 'center', cursor: 'pointer', transition: 'var(--tr)',
              background: dragOver ? 'var(--teal-50)' : 'var(--surface-2)',
              marginBottom: 16,
            }}
          >
            <input type="file" ref={fileRef} style={{ display:'none' }} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={e => handleFile(e.target.files[0])} />
            <div style={{ fontSize:'2.5rem', marginBottom:10 }}>{file ? fileIcon(file.type) : '📂'}</div>
            {file ? (
              <div>
                <div style={{ fontWeight:700, color:'var(--ink)', marginBottom:4 }}>{file.name}</div>
                <div style={{ fontSize:'.78rem', color:'var(--ink-300)' }}>{formatSize(file.size)}</div>
                <button className="btn btn-ghost btn-sm" style={{ marginTop:10 }} onClick={e => { e.stopPropagation(); setFile(null); }}>✕ Remove</button>
              </div>
            ) : (
              <div>
                <div style={{ fontWeight:700, color:'var(--ink)', marginBottom:6 }}>Drag & drop or click to browse</div>
                <div style={{ fontSize:'.8rem', color:'var(--ink-300)' }}>Supported: PDF, JPG, PNG, DOC · Max 10MB</div>
              </div>
            )}
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:16, marginBottom:16 }}>
            <div className="form-group" style={{ margin:0 }}>
              <label>Report Type</label>
              <select value={form.reportType} onChange={e => setForm(p=>({...p,reportType:e.target.value}))}>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ margin:0 }}>
              <label>Notes (optional)</label>
              <input type="text" placeholder="Add notes about this report..." value={form.notes} onChange={e => setForm(p=>({...p,notes:e.target.value}))} />
            </div>
          </div>

          <button className="btn btn-primary" onClick={handleUpload} disabled={uploading || !file}>
            {uploading ? <><span className="spinner"/>Uploading...</> : '📤 Upload Report'}
          </button>
        </div>
      </div>

      {/* Reports list */}
      <div className="content-card">
        <div className="content-card__header">
          <span className="content-card__title">📋 My Reports ({reports.length})</span>
        </div>
        {reports.length === 0 ? (
          <div className="empty-state" style={{ padding:48 }}><span style={{ fontSize:'2.5rem' }}>📋</span><p>No reports uploaded yet. Start by uploading your first medical report above.</p></div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table className="data-table">
              <thead><tr><th>File</th><th>Type</th><th>Notes</th><th>Uploaded</th><th>Size</th><th>Action</th></tr></thead>
              <tbody>
                {reports.sort((a,b) => new Date(b.uploadedAt)-new Date(a.uploadedAt)).map((r, i) => (
                  <tr key={i}>
                    <td style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <span style={{ fontSize:'1.4rem' }}>{fileIcon(r.fileType)}</span>
                      <span style={{ fontWeight:600, fontSize:'.84rem', maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.fileName}</span>
                    </td>
                    <td><span className="badge badge-teal">{r.reportType}</span></td>
                    <td style={{ color:'var(--ink-500)', fontSize:'.82rem' }}>{r.notes||'—'}</td>
                    <td style={{ fontFamily:'var(--font-mono)', fontSize:'.75rem', color:'var(--ink-300)' }}>{new Date(r.uploadedAt).toLocaleDateString()}</td>
                    <td style={{ fontSize:'.8rem', color:'var(--ink-300)' }}>{formatSize(r.fileSize)}</td>
                    <td>
                      <a href={uploadAPI.downloadUrl(r._id)} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                        ⬇ Download
                      </a>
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

import React, { useState, useEffect } from 'react';
import { doctorAPI, uploadAPI } from '../../utils/api';

export default function DoctorReports({ data, addToast }) {
  const [reports, setReports] = useState([]);
  const patients = data?.patients || [];

  useEffect(() => {
    doctorAPI.reports().then(setReports).catch(() => {});
  }, []);

  const getPatientName = (id) => patients.find(p => p._id === id)?.name || 'Unknown';

  const fileIcon = (type) => {
    if (!type) return '📋';
    if (type.includes('pdf')) return '📄';
    if (type.includes('image')) return '🖼️';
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
      <div className="content-card">
        <div className="content-card__header">
          <span className="content-card__title">📋 Patient Reports ({reports.length})</span>
        </div>
        {reports.length === 0 ? (
          <div className="empty-state" style={{ padding:48 }}>
            <span style={{ fontSize:'2.5rem' }}>📋</span>
            <p>No reports uploaded by patients yet.</p>
          </div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th><th>File</th><th>Type</th>
                  <th>Notes</th><th>Size</th><th>Uploaded</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reports.sort((a,b) => new Date(b.uploadedAt)-new Date(a.uploadedAt)).map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight:600 }}>{getPatientName(r.patientId)}</td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <span style={{ fontSize:'1.2rem' }}>{fileIcon(r.fileType)}</span>
                        <span style={{ fontSize:'.82rem', fontWeight:600, maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.fileName}</span>
                      </div>
                    </td>
                    <td><span className="badge badge-teal">{r.reportType}</span></td>
                    <td style={{ color:'var(--ink-500)', fontSize:'.82rem', maxWidth:160 }}>{r.notes||'—'}</td>
                    <td style={{ fontSize:'.78rem', color:'var(--ink-300)' }}>{formatSize(r.fileSize)}</td>
                    <td style={{ fontFamily:'var(--font-mono)', fontSize:'.75rem', color:'var(--ink-300)' }}>
                      {new Date(r.uploadedAt).toLocaleDateString()}
                    </td>
                    <td>
                      <a href={uploadAPI.downloadUrl(r._id)} target="_blank" rel="noreferrer"
                        className="btn btn-ghost btn-sm">⬇ Download</a>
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

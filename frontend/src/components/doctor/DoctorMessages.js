import React, { useState, useEffect, useRef } from 'react';
import { doctorAPI } from '../../utils/api';

export default function DoctorMessages({ data, addToast }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const bottomRef = useRef();
  const patients = data?.patients || [];

  const fetchMsgs = async () => {
    try { const res = await doctorAPI.messages(); setMessages(res.messages || []); } catch {}
  };

  useEffect(() => { fetchMsgs(); const t = setInterval(fetchMsgs, 8000); return () => clearInterval(t); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, selectedPatient]);

  useEffect(() => {
    if (!selectedPatient && patients.length > 0) setSelectedPatient(patients[0]);
  }, [patients]);

  const convoMsgs = messages.filter(m =>
    selectedPatient && (m.from === selectedPatient._id || m.to === selectedPatient._id)
  );

  const send = async () => {
    const text = input.trim();
    if (!text || !selectedPatient) return;
    setSending(true);
    setInput('');
    try {
      const msg = await doctorAPI.sendMessage({ to: selectedPatient._id, text });
      setMessages(p => [...p, msg]);
    } catch (err) { addToast(err.message, 'error'); }
    finally { setSending(false); }
  };

  const getUnread = (pid) => messages.filter(m => m.from === pid && !m.read).length;

  return (
    <div className="fade-up" style={{ display:'flex', gap:16, height:'calc(100vh - 160px)' }}>
      {/* Patient list */}
      <div className="content-card" style={{ width:260, flexShrink:0, overflow:'hidden', display:'flex', flexDirection:'column' }}>
        <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--border-light)', fontWeight:700, fontSize:'.9rem', color:'var(--ink)' }}>
          💬 Conversations
        </div>
        <div style={{ flex:1, overflowY:'auto' }}>
          {patients.length === 0 ? (
            <div className="empty-state" style={{ padding:24 }}><p>No patients yet.</p></div>
          ) : patients.map((p, i) => {
            const unread = getUnread(p._id);
            const lastMsg = messages.filter(m => m.from === p._id || m.to === p._id).slice(-1)[0];
            return (
              <button key={i} onClick={() => setSelectedPatient(p)}
                style={{
                  width:'100%', padding:'12px 14px', border:'none', textAlign:'left',
                  background: selectedPatient?._id === p._id ? 'var(--teal-50)' : 'none',
                  borderLeft: selectedPatient?._id === p._id ? '3px solid var(--teal)' : '3px solid transparent',
                  display:'flex', gap:10, alignItems:'center', transition:'var(--tr)',
                  borderBottom:'1px solid var(--border-light)',
                }}>
                <div style={{ position:'relative', flexShrink:0 }}>
                  <div style={{ width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg,var(--teal),var(--navy))', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'.9rem' }}>{p.name?.[0]}</div>
                  {unread > 0 && (
                    <span style={{ position:'absolute', top:-4, right:-4, width:16, height:16, borderRadius:'50%', background:'var(--red)', color:'white', fontSize:'.6rem', fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center' }}>{unread}</span>
                  )}
                </div>
                <div style={{ minWidth:0, flex:1 }}>
                  <div style={{ fontWeight:700, fontSize:'.84rem', color:'var(--ink)' }}>{p.name}</div>
                  {lastMsg && <div style={{ fontSize:'.72rem', color:'var(--ink-300)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', marginTop:2 }}>{lastMsg.text}</div>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat area */}
      <div className="content-card" style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        {selectedPatient ? (
          <>
            <div style={{ padding:'14px 18px', borderBottom:'1px solid var(--border-light)', display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ width:38, height:38, borderRadius:'50%', background:'linear-gradient(135deg,var(--teal),var(--navy))', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, flexShrink:0 }}>{selectedPatient.name?.[0]}</div>
              <div>
                <div style={{ fontWeight:700, color:'var(--ink)' }}>{selectedPatient.name}</div>
                <div style={{ fontSize:'.74rem', color:'var(--ink-300)' }}>{selectedPatient.email}</div>
              </div>
            </div>

            <div style={{ flex:1, overflowY:'auto', padding:16, display:'flex', flexDirection:'column', gap:10, background:'var(--surface-2)' }}>
              {convoMsgs.length === 0 && (
                <div className="empty-state"><span style={{fontSize:'2rem'}}>💬</span><p>No messages with this patient yet. Send a hello!</p></div>
              )}
              {convoMsgs.map((m, i) => {
                const isMe = m.from !== selectedPatient._id;
                return (
                  <div key={i} style={{ display:'flex', flexDirection: isMe ? 'row-reverse' : 'row', gap:8 }}>
                    <div style={{ width:32, height:32, borderRadius:'50%', background: isMe ? 'linear-gradient(135deg,var(--navy),var(--gold))' : 'linear-gradient(135deg,var(--teal),var(--navy))', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:'.82rem', fontWeight:700, flexShrink:0 }}>
                      {isMe ? data?.profile?.name?.[0] : selectedPatient.name?.[0]}
                    </div>
                    <div style={{ maxWidth:'72%' }}>
                      <div style={{ padding:'9px 13px', borderRadius:14, background: isMe ? 'linear-gradient(135deg,var(--navy),var(--gold))' : 'var(--surface)', color: isMe ? 'white' : 'var(--ink)', border: isMe ? 'none' : '1px solid var(--border-light)', fontSize:'.86rem', lineHeight:1.5, borderBottomRightRadius: isMe ? 4 : 14, borderBottomLeftRadius: isMe ? 14 : 4 }}>
                        {m.text}
                      </div>
                      <div style={{ fontSize:'.68rem', color:'var(--ink-300)', marginTop:3, textAlign: isMe ? 'right' : 'left' }}>
                        {new Date(m.timestamp).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <div style={{ padding:'12px 14px', borderTop:'1px solid var(--border-light)', display:'flex', gap:10, background:'var(--surface)' }}>
              <input type="text" placeholder={`Message ${selectedPatient.name}...`} value={input}
                onChange={e => setInput(e.target.value)} onKeyDown={e => e.key==='Enter' && send()}
                style={{ flex:1, padding:'10px 14px', border:'1.5px solid var(--border)', borderRadius:'var(--r-md)', fontSize:'.9rem', outline:'none' }} />
              <button className="btn btn-primary" onClick={send} disabled={!input.trim()||sending}>
                {sending ? <span className="spinner"/> : '➤ Send'}
              </button>
            </div>
          </>
        ) : (
          <div className="empty-state" style={{ padding:60 }}><span style={{fontSize:'2.5rem'}}>💬</span><p>Select a patient to start messaging.</p></div>
        )}
      </div>
    </div>
  );
}

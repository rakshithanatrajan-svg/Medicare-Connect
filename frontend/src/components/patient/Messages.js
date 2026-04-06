import React, { useState, useEffect, useRef } from 'react';
import { patientAPI } from '../../utils/api';

export default function Messages({ data, addToast }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef();
  const doctor = data?.doctor;

  const fetchMsgs = async () => {
    try { setMessages(await patientAPI.messages()); } catch {}
  };

  useEffect(() => { fetchMsgs(); const t = setInterval(fetchMsgs, 10000); return () => clearInterval(t); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text) return;
    setSending(true);
    setInput('');
    try {
      const msg = await patientAPI.sendMessage({ text });
      setMessages(p => [...p, msg]);
    } catch (err) { addToast(err.message, 'error'); }
    finally { setSending(false); }
  };

  return (
    <div className="fade-up" style={{ display:'flex', flexDirection:'column', height:'calc(100vh - 160px)' }}>
      {/* Doctor header */}
      {doctor && (
        <div className="content-card" style={{ marginBottom:16, flexShrink:0 }}>
          <div style={{ padding:'14px 20px', display:'flex', alignItems:'center', gap:14 }}>
            <div style={{ width:44, height:44, borderRadius:'50%', background:'linear-gradient(135deg,var(--navy),var(--gold))', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'1.1rem', flexShrink:0 }}>{doctor.name?.[0]}</div>
            <div>
              <div style={{ fontWeight:700, color:'var(--ink)' }}>{doctor.name}</div>
              <div style={{ fontSize:'.78rem', color:'var(--ink-500)' }}>{doctor.specialization}</div>
              <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:3, fontSize:'.72rem', color:'var(--green)' }}>
                <span style={{ width:6, height:6, borderRadius:'50%', background:'var(--green)' }} />
                Available · Usually responds within 24 hrs
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="content-card" style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <div style={{ flex:1, overflowY:'auto', padding:20, display:'flex', flexDirection:'column', gap:12, background:'var(--surface-2)' }}>
          {messages.length === 0 && (
            <div className="empty-state"><span style={{fontSize:'2rem'}}>💬</span><p>No messages yet. Say hello to your doctor!</p></div>
          )}
          {messages.map((m, i) => {
            const isMe = m.from !== (doctor?._id || 'doctor-001');
            return (
              <div key={i} style={{ display:'flex', flexDirection: isMe ? 'row-reverse' : 'row', gap:10 }}>
                <div style={{ width:34, height:34, borderRadius:'50%', background: isMe ? 'linear-gradient(135deg,var(--teal),var(--navy))' : 'linear-gradient(135deg,var(--navy),var(--gold))', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'.84rem', flexShrink:0 }}>
                  {isMe ? data?.profile?.name?.[0] : doctor?.name?.[0]}
                </div>
                <div style={{ maxWidth:'72%' }}>
                  <div style={{ padding:'10px 14px', borderRadius:14, background: isMe ? 'linear-gradient(135deg,var(--navy),var(--teal))' : 'var(--surface)', color: isMe ? 'white' : 'var(--ink)', border: isMe ? 'none' : '1px solid var(--border-light)', fontSize:'.86rem', lineHeight:1.5, borderBottomRightRadius: isMe ? 4 : 14, borderBottomLeftRadius: isMe ? 14 : 4 }}>
                    {m.text}
                  </div>
                  <div style={{ fontSize:'.68rem', color:'var(--ink-300)', marginTop:4, textAlign: isMe ? 'right' : 'left' }}>
                    {new Date(m.timestamp).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <div style={{ padding:'12px 16px', borderTop:'1px solid var(--border-light)', display:'flex', gap:10, background:'var(--surface)' }}>
          <input
            type="text"
            placeholder="Type a message to your doctor..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            style={{ flex:1, padding:'10px 14px', border:'1.5px solid var(--border)', borderRadius:'var(--r-md)', fontSize:'.9rem', outline:'none' }}
          />
          <button className="btn btn-primary" onClick={send} disabled={!input.trim() || sending}>
            {sending ? <span className="spinner"/> : '➤ Send'}
          </button>
        </div>
      </div>
    </div>
  );
}

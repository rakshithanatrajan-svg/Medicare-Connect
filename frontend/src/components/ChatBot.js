import React, { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../utils/api';
import './ChatBot.css';

const FAQS = [
  'How do I book an appointment?',
  'How to set a medicine reminder?',
  'How to upload a medical report?',
  'What are my latest prescriptions?',
  'How to message my doctor?',
];

const AUTO = {
  'appointment': 'To book an appointment, go to **Appointments** in the sidebar and click **Book Appointment**. Choose your preferred date and time.',
  'reminder': 'Go to **Medicine Reminders** in the sidebar. Click **Add Reminder**, enter your medicine name and time, and save!',
  'report': 'Navigate to **My Reports** → click **Upload Report**. You can upload PDF, JPG, or PNG files up to 10MB.',
  'prescription': 'Your prescriptions are in the **Prescriptions** section. Your doctor updates them after each consultation.',
  'message': 'Go to **Messages** in the sidebar to chat directly with your doctor.',
  'emergency': '🚨 **CALL 112 IMMEDIATELY** or go to the nearest emergency room. This platform is for non-emergency support only.',
};

function getAuto(text) {
  const t = text.toLowerCase();
  if (t.includes('emergency') || t.includes('112') || t.includes('ambulance')) return AUTO.emergency;
  if (t.includes('appointment') || t.includes('book') || t.includes('schedule')) return AUTO.appointment;
  if (t.includes('reminder') || t.includes('medicine') || t.includes('alarm')) return AUTO.reminder;
  if (t.includes('report') || t.includes('upload') || t.includes('file')) return AUTO.report;
  if (t.includes('prescription') || t.includes('tablet') || t.includes('dosage')) return AUTO.prescription;
  if (t.includes('message') || t.includes('doctor') || t.includes('contact')) return AUTO.message;
  return null;
}

function Bubble({ msg }) {
  const isBot = msg.role === 'bot';
  return (
    <div className={`chat-bubble chat-bubble--${msg.role}`}>
      {isBot && <div className="chat-bubble__avatar">🤖</div>}
      <div className="chat-bubble__text"
        dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>') }}
      />
    </div>
  );
}

export default function ChatBot({ onClose, user }) {
  const [msgs, setMsgs] = useState([{
    role: 'bot',
    text: `Hi ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm your MediCare AI Assistant. I can help you navigate the platform, answer health FAQs, and provide guidance.\n\nHow can I help you today?`,
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('auto');
  const bottomRef = useRef();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, loading]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg) return;
    setInput('');
    const userMsg = { role: 'user', text: msg };
    setMsgs(p => [...p, userMsg]);
    setLoading(true);

    const auto = getAuto(msg);
    if (auto && mode === 'auto') {
      await new Promise(r => setTimeout(r, 700));
      setLoading(false);
      setMsgs(p => [...p, { role: 'bot', text: auto }]);
      return;
    }

    try {
      const all = [...msgs, userMsg];
      const { reply } = await aiAPI.chat(all, { role: user?.role, name: user?.name });
      setMsgs(p => [...p, { role: 'bot', text: reply }]);
    } catch {
      setMsgs(p => [...p, { role: 'bot', text: "I'm having trouble right now. Please try again or contact support." }]);
    }
    setLoading(false);
  };

  return (
    <div className="chatbot">
      <div className="chatbot__header">
        <div className="chatbot__header-left">
          <div className="chatbot__avatar-wrap">🤖</div>
          <div>
            <div className="chatbot__name">MediCare AI</div>
            <div className="chatbot__status"><span className="chatbot__dot" /> Online</div>
          </div>
        </div>
        <div style={{ display:'flex', gap:6, alignItems:'center' }}>
          <button
            className={`mode-btn ${mode === 'ai' ? 'mode-btn--on' : ''}`}
            onClick={() => setMode(m => m === 'auto' ? 'ai' : 'auto')}
            title="Toggle Claude AI mode"
          >
            {mode === 'ai' ? '🧠 AI' : '💡 FAQ'}
          </button>
          <button className="chatbot__close" onClick={onClose}>✕</button>
        </div>
      </div>

      <div className="chatbot__messages">
        {msgs.map((m, i) => <Bubble key={i} msg={m} />)}
        {loading && (
          <div className="chat-bubble chat-bubble--bot">
            <div className="chat-bubble__avatar">🤖</div>
            <div className="chat-typing"><span/><span/><span/></div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {msgs.length <= 2 && (
        <div className="chatbot__faqs">
          {FAQS.map((q, i) => (
            <button key={i} className="chatbot__faq-btn" onClick={() => send(q)}>{q}</button>
          ))}
        </div>
      )}

      <div className="chatbot__input-row">
        <textarea
          className="chatbot__input"
          placeholder="Ask anything..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
          rows={1}
        />
        <button className="chatbot__send" onClick={() => send()} disabled={!input.trim() || loading}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
          </svg>
        </button>
      </div>
      <div className="chatbot__footer-note"> · MediCare Connect</div>
    </div>
  );
}

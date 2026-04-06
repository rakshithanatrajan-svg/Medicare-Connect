const router = require('express').Router();
const { auth } = require('../middleware/auth');

// POST /api/ai/chat
router.post('/chat', auth, async (req, res) => {
  const { messages, context } = req.body;
  if (!messages?.length) return res.status(400).json({ error: 'Messages required' });

  const systemPrompt = `You are MediCare AI Assistant — a compassionate, professional healthcare support bot.
You assist ${context?.role === 'doctor' ? 'Dr. ' + context?.name + ', a physician' : 'patient ' + context?.name} using the MediCare Connect platform.

Your capabilities:
- Answer medical FAQs clearly (always recommend consulting their doctor for personal advice)
- Guide users through platform features (appointments, prescriptions, reminders, reports)
- Provide general health & wellness tips
- Help interpret common medical terms (NOT diagnose)
- Remind users about medication schedules
- Provide mental health support and direct to resources when needed

Rules:
- Always be warm, empathetic and professional
- For emergencies: immediately say "Call 112 or go to nearest ER"
- Never diagnose or prescribe — always defer to the patient's doctor
- Keep responses concise (2-4 sentences) unless detail is requested
- Use **bold** for important points
- For ${context?.role === 'doctor' ? 'doctors: help with clinical queries, patient management, and medical reference' : 'patients: focus on their wellbeing, medication adherence, and platform navigation'}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: systemPrompt,
        messages: messages.slice(-10).map(m => ({
          role: m.role === 'bot' ? 'assistant' : 'user',
          content: m.text,
        })),
      }),
    });
    const data = await response.json();
    const reply = data.content?.[0]?.text || "I'm here to help! Could you rephrase that?";
    res.json({ reply });
  } catch (err) {
    res.json({ reply: "I'm having trouble connecting right now. Please try again in a moment, or contact our support team for urgent matters." });
  }
});

module.exports = router;
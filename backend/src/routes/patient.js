const router = require('express').Router();
const { auth } = require('../middleware/auth');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const Reminder = require('../models/Reminder');
const Message = require('../models/Message');
const Vital = require('../models/Vital');
const Report = require('../models/Report');

// GET /api/patient/dashboard
router.get('/dashboard', auth, async (req, res) => {
  const patient = await User.findById(req.user.id).select('-password');
  const doctor = patient.doctorId ? await User.findById(patient.doctorId).select('-password') : null;
  const appointments = await Appointment.find({ patientId: req.user.id }).sort({ date: -1 });
  const prescriptions = await Prescription.find({ patientId: req.user.id }).sort({ createdAt: -1 });
  const reminders = await Reminder.find({ patientId: req.user.id, active: true });
  const vitals = await Vital.find({ patientId: req.user.id }).sort({ date: -1 }).limit(1);

  res.json({ patient, doctor, appointments, prescriptions, reminders, latestVitals: vitals[0] || null });
});

// GET /api/patient/vitals
router.get('/vitals', auth, async (req, res) => {
  const vitals = await Vital.find({ patientId: req.user.id }).sort({ date: -1 });
  res.json(vitals);
});

// POST /api/patient/vitals
router.post('/vitals', auth, async (req, res) => {
  const { date, bp, pulse, weight, sugar, temp } = req.body;
  const vital = await Vital.create({ patientId: req.user.id, date, bp, pulse, weight, sugar, temp });
  res.status(201).json(vital);
});

// GET /api/patient/reminders
router.get('/reminders', auth, async (req, res) => {
  const reminders = await Reminder.find({ patientId: req.user.id }).sort({ createdAt: -1 });
  res.json(reminders);
});

// POST /api/patient/reminders
router.post('/reminders', auth, async (req, res) => {
  const { medicine, time, frequency } = req.body;
  const reminder = await Reminder.create({ patientId: req.user.id, medicine, time, frequency });
  res.status(201).json(reminder);
});

// PATCH /api/patient/reminders/:id
router.patch('/reminders/:id', auth, async (req, res) => {
  const reminder = await Reminder.findOneAndUpdate(
    { _id: req.params.id, patientId: req.user.id },
    req.body,
    { new: true }
  );
  if (!reminder) return res.status(404).json({ error: 'Reminder not found' });
  res.json(reminder);
});

// DELETE /api/patient/reminders/:id
router.delete('/reminders/:id', auth, async (req, res) => {
  await Reminder.findOneAndDelete({ _id: req.params.id, patientId: req.user.id });
  res.json({ success: true });
});

// GET /api/patient/messages
router.get('/messages', auth, async (req, res) => {
  const patient = await User.findById(req.user.id);
  const messages = await Message.find({
    $or: [
      { from: req.user.id, to: patient.doctorId },
      { from: patient.doctorId, to: req.user.id },
    ]
  }).sort({ createdAt: 1 });
  res.json(messages);
});

// POST /api/patient/messages
router.post('/messages', auth, async (req, res) => {
  const { text } = req.body;
  const patient = await User.findById(req.user.id);
  if (!patient.doctorId) return res.status(400).json({ error: 'No doctor assigned' });
  const message = await Message.create({ from: req.user.id, to: patient.doctorId, text });
  res.status(201).json(message);
});

// POST /api/patient/appointments
router.post('/appointments', auth, async (req, res) => {
  const { date, time, type, notes } = req.body;
  const patient = await User.findById(req.user.id);
  if (!patient.doctorId) return res.status(400).json({ error: 'No doctor assigned' });
  const appointment = await Appointment.create({
    patientId: req.user.id,
    doctorId: patient.doctorId,
    date, time, type, notes,
    status: 'pending',
  });
  res.status(201).json(appointment);
});

// POST /api/patient/contact
router.post('/contact', auth, async (req, res) => {
  // Just acknowledge — can store in DB later if needed
  res.json({ success: true, message: 'Contact form submitted' });
});

// POST /api/patient/volunteer
router.post('/volunteer', auth, async (req, res) => {
  res.json({ success: true, message: 'Volunteer registration submitted' });
});
// PATCH /api/patient/doctor — change assigned doctor
router.patch('/doctor', auth, async (req, res) => {
  try {
    const { doctorId } = req.body;
    if (!doctorId) return res.status(400).json({ error: 'doctorId required' });
    const doctor = await User.findOne({ _id: doctorId, role: 'doctor' });
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
    await User.findByIdAndUpdate(req.user.id, { doctorId });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// PATCH /api/patient/profile
router.patch('/profile', auth, async (req, res) => {
  try {
    const { phone, address, emergencyContact } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { phone, address, emergencyContact },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;
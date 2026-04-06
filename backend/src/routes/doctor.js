const router = require('express').Router();
const { auth, requireRole } = require('../middleware/auth');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const Reminder = require('../models/Reminder');
const Message = require('../models/Message');
const Vital = require('../models/Vital');
const Report = require('../models/Report');

// GET /api/doctor/dashboard
router.get('/dashboard', auth, requireRole('doctor'), async (req, res) => {
  const doctor = await User.findById(req.user.id).select('-password');
  const patients = await User.find({ role: 'patient', doctorId: req.user.id }).select('-password');
  const appointments = await Appointment.find({ doctorId: req.user.id }).sort({ date: -1 });
  const pendingAppointments = appointments.filter(a => a.status === 'pending');
  res.json({ profile: doctor, patients, appointments, pendingAppointments });
});

// GET /api/doctor/patients
router.get('/patients', auth, requireRole('doctor'), async (req, res) => {
  const patients = await User.find({ role: 'patient', doctorId: req.user.id }).select('-password');
  res.json(patients);
});

// GET /api/doctor/patients/:id
router.get('/patients/:id', auth, requireRole('doctor'), async (req, res) => {
  const patient = await User.findById(req.params.id).select('-password');
  if (!patient) return res.status(404).json({ error: 'Patient not found' });

  const vitals = await Vital.find({ patientId: req.params.id }).sort({ date: -1 });
  const prescriptions = await Prescription.find({ patientId: req.params.id }).sort({ createdAt: -1 });
  const reports = await Report.find({ patientId: req.params.id }).sort({ createdAt: -1 });
  const reminders = await Reminder.find({ patientId: req.params.id });
  const appointments = await Appointment.find({ patientId: req.params.id }).sort({ date: -1 });

  res.json({ patient, vitals, prescriptions, reports, reminders, appointments });
});

// POST /api/doctor/prescriptions
router.post('/prescriptions', auth, requireRole('doctor'), async (req, res) => {
  const { patientId, date, diagnosis, medicines, notes, followUp } = req.body;

  const prescription = await Prescription.create({
    patientId, doctorId: req.user.id,
    date, diagnosis, medicines, notes, followUp,
  });

  // Auto-create reminders for each medicine
  for (const med of medicines) {
    let time = '08:00';
    if (med.timing?.toLowerCase().includes('night')) time = '21:00';
    else if (med.timing?.toLowerCase().includes('afternoon')) time = '13:00';

    await Reminder.create({
      patientId,
      medicine: `${med.name} — ${med.dosage}`,
      time,
      frequency: med.frequency || 'Daily',
      active: true,
    });
  }

  res.status(201).json(prescription);
});

// PATCH /api/doctor/appointments/:id
router.patch('/appointments/:id', auth, requireRole('doctor'), async (req, res) => {
  const appointment = await Appointment.findOneAndUpdate(
    { _id: req.params.id, doctorId: req.user.id },
    req.body,
    { new: true }
  );
  if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
  res.json(appointment);
});

// GET /api/doctor/messages
router.get('/messages', auth, requireRole('doctor'), async (req, res) => {
  const patients = await User.find({ role: 'patient', doctorId: req.user.id }).select('_id name');
  const patientIds = patients.map(p => p._id);

  const messages = await Message.find({
    $or: [
      { from: req.user.id, to: { $in: patientIds } },
      { from: { $in: patientIds }, to: req.user.id },
    ]
  }).sort({ createdAt: 1 });

  res.json({ messages, patients });
});

// POST /api/doctor/messages
router.post('/messages', auth, requireRole('doctor'), async (req, res) => {
  const { to, text } = req.body;
  const message = await Message.create({ from: req.user.id, to, text });
  res.status(201).json(message);
});

// GET /api/doctor/reports
router.get('/reports', auth, requireRole('doctor'), async (req, res) => {
  const patients = await User.find({ role: 'patient', doctorId: req.user.id }).select('_id');
  const patientIds = patients.map(p => p._id);
  const reports = await Report.find({ patientId: { $in: patientIds } }).sort({ createdAt: -1 });
  res.json(reports);
});
// PATCH /api/doctor/profile
router.patch('/profile', auth, requireRole('doctor'), async (req, res) => {
  try {
    const { phone, hospital, experience } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { phone, hospital, experience },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;
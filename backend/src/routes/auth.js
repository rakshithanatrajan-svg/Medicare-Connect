const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET, auth } = require('../middleware/auth');

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required' });

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user)
    return res.status(401).json({ error: 'No account found with this email' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid)
    return res.status(401).json({ error: 'Incorrect password' });

  const token = jwt.sign(
    { id: user._id, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  const { password: _, ...safeUser } = user.toObject();
  res.json({ token, user: safeUser });
});

router.post('/register', async (req, res) => {
  const {
    name, email, password, role,
    phone, dob, gender, bloodGroup, address, emergencyContact,
    specialization, qualification, hospital, experience, licenseNo,
  } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ error: 'Name, email and password are required' });

  if (!role || !['patient', 'doctor'].includes(role))
    return res.status(400).json({ error: 'Role must be patient or doctor' });

  if (password.length < 6)
    return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing)
    return res.status(409).json({ error: 'An account with this email already exists' });

  const hashed = await bcrypt.hash(password, 10);

  let doctorId = null;
  if (role === 'patient') {
    const anyDoctor = await User.findOne({ role: 'doctor' });
    doctorId = anyDoctor ? anyDoctor._id : null;
  }

  const newUser = await User.create({
    name, email: email.toLowerCase(), password: hashed, role,
    phone, dob, gender, bloodGroup, address, emergencyContact,
    specialization, qualification, hospital, experience, licenseNo,
    doctorId,
  });

  if (role === 'doctor') {
    await User.updateMany(
      { role: 'patient', doctorId: null },
      { doctorId: newUser._id }
    );
  }

  const token = jwt.sign(
    { id: newUser._id, role: newUser.role, name: newUser.name },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  const { password: _, ...safeUser } = newUser.toObject();
  res.status(201).json({ token, user: safeUser });
});

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});
// GET /api/auth/doctors — public, no auth needed
router.get('/doctors', async (req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor' }).select('name specialization hospital qualification');
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;
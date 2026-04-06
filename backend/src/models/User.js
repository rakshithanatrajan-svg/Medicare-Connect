const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  password: String,
  role: { type: String, enum: ['patient', 'doctor'] },
  phone: { type: String, default: '' },
  dob: { type: String, default: '' },
  gender: { type: String, default: '' },
  bloodGroup: { type: String, default: '' },
  address: { type: String, default: '' },
  emergencyContact: { type: String, default: '' },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  specialization: { type: String, default: '' },
  qualification: { type: String, default: '' },
  hospital: { type: String, default: '' },
  experience: { type: String, default: '' },
  licenseNo: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
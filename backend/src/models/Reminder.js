const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  medicine: String,
  time: String,
  frequency: String,
  active: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Reminder', reminderSchema);
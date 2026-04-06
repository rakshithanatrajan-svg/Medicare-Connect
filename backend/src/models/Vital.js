const mongoose = require('mongoose');

const vitalSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: String,
  bp: String,
  pulse: Number,
  weight: Number,
  sugar: Number,
  temp: Number,
}, { timestamps: true });

module.exports = mongoose.model('Vital', vitalSchema);
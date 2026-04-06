const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: String,
  type: String,
  size: Number,
  data: String,
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
const mongoose = require('mongoose');

const interactionSchema = new mongoose.Schema({
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  type: { type: String, enum: ['call', 'meeting', 'email', 'site_visit'], required: true },
  date: { type: Date, required: true, default: Date.now },
  notes: { type: String, required: true },
  followUpDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Interaction', interactionSchema);

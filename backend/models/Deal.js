const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema({
  title: { type: String, required: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  status: { type: String, enum: ['New', 'Contacted', 'Negotiation', 'Closed'], default: 'New' },
  value: { type: Number },
  closingDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Deal', dealSchema);

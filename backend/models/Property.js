const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  type: { type: String, required: true }, // e.g., Apartment, Villa, Plot
  location: { type: String, required: true },
  price: { type: Number, required: true },
  status: { type: String, enum: ['Available', 'Sold'], default: 'Available' },
}, { timestamps: true });

module.exports = mongoose.model('Property', propertySchema);

const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  address: { type: String },
  type: { type: String, enum: ['Buyer', 'Seller'], required: true },
  tags: [{ type: String }], // 'premium', 'urgent', 'investor'
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },

  // Client Logic
  assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  score: { type: Number, default: 0 }, // 0 - 100 Lead Score
  nextFollowUp: { type: Date },

  // Buyer Specifics
  budget: { type: Number },
  preferredLocation: { type: String },
  propertyType: { type: String },

  // Seller Specifics
  propertyDetails: { type: String },
  priceExpectation: { type: Number },

  // Document Storage
  documents: [{
    fileName: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

clientSchema.pre('save', function(next) {
  let calcScore = 0;
  
  if (this.budget && this.budget >= 500000) calcScore += 30;
  if (this.priceExpectation && this.priceExpectation >= 500000) calcScore += 30;
  
  if (this.tags.includes('premium')) calcScore += 20;
  if (this.tags.includes('investor')) calcScore += 30;
  if (this.tags.includes('urgent')) calcScore += 40;
  
  if (this.type === 'Buyer' && this.propertyType) calcScore += 10;
  
  // AI Lead classification
  let aiTag = 'Cold ❄️';
  if (calcScore >= 60) aiTag = 'Hot 🔥';
  else if (calcScore >= 30) aiTag = 'Warm 🙂';

  this.tags = this.tags.filter(t => !['Hot 🔥', 'Warm 🙂', 'Cold ❄️'].includes(t));
  this.tags.push(aiTag);
  
  this.score = Math.min(calcScore, 100);
  next();
});

module.exports = mongoose.model('Client', clientSchema);

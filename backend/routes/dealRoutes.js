const express = require('express');
const router = express.Router();
const Deal = require('../models/Deal');
const { protect } = require('../middleware/auth');

// Get all deals
router.get('/', protect, async (req, res) => {
  try {
    const deals = await Deal.find().populate('clientId').sort({ createdAt: -1 });
    res.json(deals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create deal
router.post('/', protect, async (req, res) => {
  const deal = new Deal(req.body);
  try {
    const newDeal = await deal.save();
    res.status(201).json(newDeal);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update deal status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const deal = await Deal.findByIdAndUpdate(
      req.params.id, 
      { status: req.body.status },
      { new: true }
    );
    if (req.io) req.io.emit('dealUpdated', deal);
    res.json(deal);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;

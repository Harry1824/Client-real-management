const express = require('express');
const router = express.Router();
const Interaction = require('../models/Interaction');

// Get interactions for a specific client
router.get('/client/:clientId', async (req, res) => {
  try {
    const interactions = await Interaction.find({ clientId: req.params.clientId }).sort({ date: -1 });
    res.json(interactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create interaction
router.post('/', async (req, res) => {
  const interaction = new Interaction(req.body);
  try {
    const newInteraction = await interaction.save();

    // Auto-update Client Score (Lead Scoring System) & Smart Follow-up
    const Client = require('../models/Client');
    await Client.findByIdAndUpdate(req.body.clientId, { 
      $inc: { score: 5 }, // Boost score 
      nextFollowUp: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Next week
    });

    res.status(201).json(newInteraction);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;

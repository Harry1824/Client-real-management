const express = require('express');
const router = express.Router();
const Client = require('../models/Client');
const { protect } = require('../middleware/auth');

// Get all clients
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'Admin' ? {} : { assignedAgent: req.user.id };
    const clients = await Client.find(filter).sort({ createdAt: -1 });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single client
router.get('/:id', protect, async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) return res.status(404).json({ message: 'Client not found' });
    res.json(client);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create client
router.post('/', protect, async (req, res) => {
  const clientData = { ...req.body, assignedAgent: req.user.id };
  const client = new Client(clientData);
  try {
    const newClient = await client.save();
    if (req.io) req.io.emit('clientAdded', newClient);
    res.status(201).json(newClient);
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      return res.status(400).json({ message: 'Client with this email already exists' });
    }
    res.status(400).json({ message: error.message });
  }
});

// Update client
router.put('/:id', protect, async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (req.io) req.io.emit('clientUpdated', client);
    res.json(client);
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      return res.status(400).json({ message: 'Client with this email already exists' });
    }
    res.status(400).json({ message: error.message });
  }
});

// Delete client
router.delete('/:id', protect, async (req, res) => {
  try {
    await Client.findByIdAndDelete(req.params.id);
    if (req.io) req.io.emit('clientDeleted', req.params.id);
    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

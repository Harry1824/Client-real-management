const express = require('express');
const router = express.Router();
const Client = require('../models/Client');
const Deal = require('../models/Deal');
const Interaction = require('../models/Interaction');

// @route GET /api/analytics
router.get('/', async (req, res) => {
  try {
    const clients = await Client.countDocuments();
    const activeDeals = await Deal.countDocuments({ status: { $ne: 'Closed' } });
    const closedDeals = await Deal.countDocuments({ status: 'Closed' });
    
    // Revenue projection
    const deals = await Deal.find();
    const expectedRevenue = deals.reduce((acc, deal) => {
      if(deal.status === 'Closed') return acc + deal.value;
      if(deal.status === 'Negotiation') return acc + (deal.value * 0.7);
      return acc + (deal.value * 0.2);
    }, 0);

    // Distribution
    const buyers = await Client.countDocuments({ type: 'Buyer' });
    const sellers = await Client.countDocuments({ type: 'Seller' });
    
    // Interactions over time
    const interactions = await Interaction.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$date" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      totals: { clients, activeDeals, closedDeals, expectedRevenue },
      distribution: [
        { name: 'Buyers', value: buyers },
        { name: 'Sellers', value: sellers }
      ],
      interactions
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

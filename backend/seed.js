const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Client = require('./models/Client');
const Deal = require('./models/Deal');
const Interaction = require('./models/Interaction');

dotenv.config();
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/client-management';

const userSchema = require('./models/User');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing
    await Client.deleteMany({});
    await Deal.deleteMany({});
    await Interaction.deleteMany({});
    await userSchema.deleteMany({});

    // Create Admin User
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    const adminUser = await userSchema.create({
      name: 'System Admin',
      email: 'admin@crm.pro',
      password: hashedPassword,
      role: 'Admin'
    });

    // Create Clients
    const client1 = await Client.create({
      name: 'Michael Scott', email: 'michael@dundermifflin.com', phone: '+1 570-555-1234',
      type: 'Buyer', address: '1725 Slough Avenue, Scranton, PA', budget: 450000, 
      tags: ['urgent'], status: 'active'
    });
    const client2 = await Client.create({
      name: 'Dwight Schrute', email: 'dwight@schrute.farms', phone: '+1 570-555-5678',
      type: 'Seller', address: 'Schrute Farms, Honesdale, PA', priceExpectation: 800000, 
      tags: ['investor', 'premium'], status: 'active'
    });

    // Create Deals
    await Deal.create([
      { title: 'Condo in Downtown', clientId: client1._id, status: 'Negotiation', value: 430000 },
      { title: 'Farm Sale', clientId: client2._id, status: 'Contacted', value: 850000 }
    ]);

    // Create Interactions
    await Interaction.create([
      { clientId: client1._id, type: 'call', notes: 'Michael wants a place with a plasma TV.' },
      { clientId: client1._id, type: 'site_visit', notes: 'Showed him the condo. He liked the open plan.' },
      { clientId: client2._id, type: 'meeting', notes: 'Discussed farm valuation. Dwight is firm on price.' },
    ]);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding DB:', error);
    process.exit(1);
  }
};

seedDatabase();

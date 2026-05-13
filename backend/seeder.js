/**
 * AgriChain - Database Seeder
 * Run: node seeder.js
 * This creates demo users for all roles so you can test immediately.
 */
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const users = [
  { name: 'Rajesh Kumar', email: 'farmer@demo.com', password: 'demo123', role: 'farmer', walletAddress: '0xFarmer1234567890123456789012345678901234', phone: '9876543210', address: 'Nashik, Maharashtra' },
  { name: 'Suresh Logistics', email: 'distributor@demo.com', password: 'demo123', role: 'distributor', walletAddress: '0xDistributor1234567890123456789012345678', phone: '9876543211', address: 'Pune, Maharashtra' },
  { name: 'Meena Fresh Mart', email: 'retailer@demo.com', password: 'demo123', role: 'retailer', walletAddress: '0xRetailer12345678901234567890123456789012', phone: '9876543212', address: 'Mumbai, Maharashtra' },
  { name: 'Anjali Singh', email: 'consumer@demo.com', password: 'demo123', role: 'consumer', walletAddress: '0xConsumer123456789012345678901234567890', phone: '9876543213', address: 'Bandra, Mumbai' },
  { name: 'Admin User', email: 'admin@demo.com', password: 'demo123', role: 'admin', walletAddress: '', phone: '9999999999', address: 'AgriChain HQ' },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/agrichain');
  console.log('🔗 Connected to MongoDB');
  
  await User.deleteMany({});
  console.log('🗑️  Cleared existing users');
  
  for (const u of users) {
    await User.create(u);
    console.log(`✅ Created ${u.role}: ${u.email}`);
  }
  
  console.log('\n🎉 Seeding complete!');
  console.log('\n📋 Demo Credentials:');
  users.forEach(u => console.log(`  ${u.role.padEnd(12)} | ${u.email.padEnd(30)} | demo123`));
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });

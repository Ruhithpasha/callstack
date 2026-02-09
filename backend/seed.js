import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { seedTemplateCollections } from './src/utils/seedTemplates.js';

// Load environment variables
dotenv.config();

/**
 * Seed Database Script
 * Run this script to populate template collections
 * Usage: node seed.js
 */
async function seedDatabase() {
  try {
    // Connect to MongoDB
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    // Use a default userId (you can change this to match your actual user)
    const defaultUserId = '507f1f77bcf86cd799439011';

    console.log('🌱 Seeding template collections...');
    await seedTemplateCollections(defaultUserId);

    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();

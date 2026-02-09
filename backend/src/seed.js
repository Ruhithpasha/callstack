import mongoose from 'mongoose';
import { connectDatabase } from './config/database.js';
import User from './models/User.model.js';
import Collection from './models/Collection.model.js';
import Run from './models/Run.model.js';
import bcrypt from 'bcryptjs';

/**
 * Seed Script
 * Populates the database with sample data for development
 */

const seedData = async () => {
  try {
    console.log('🌱 Starting database seed...');

    // Connect to database
    await connectDatabase();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Collection.deleteMany({}),
      Run.deleteMany({}),
    ]);

    // Create sample users
    console.log('👤 Creating sample users...');
    const hashedPassword = await bcrypt.hash('Test123!', 10);

    const users = await User.create([
      {
        name: 'Demo User',
        email: 'demo@example.com',
        password: hashedPassword,
      },
      {
        name: 'Test User',
        email: 'test@example.com',
        password: hashedPassword,
      },
    ]);

    console.log(`✅ Created ${users.length} users`);

    // Create sample collections
    console.log('📁 Creating sample collections...');
    const collections = await Collection.create([
      {
        name: 'User API Tests',
        description: 'Tests for user management endpoints',
        userId: users[0]._id,
        requests: [
          {
            name: 'Get All Users',
            method: 'GET',
            url: 'https://jsonplaceholder.typicode.com/users',
            headers: new Map([['Content-Type', 'application/json']]),
            tests: [
              {
                type: 'status',
                operator: 'equals',
                value: '200',
              },
            ],
            order: 0,
          },
          {
            name: 'Get User by ID',
            method: 'GET',
            url: 'https://jsonplaceholder.typicode.com/users/1',
            headers: new Map([['Content-Type', 'application/json']]),
            tests: [
              {
                type: 'status',
                operator: 'equals',
                value: '200',
              },
              {
                type: 'body',
                field: 'id',
                operator: 'equals',
                value: '1',
              },
            ],
            order: 1,
          },
        ],
      },
      {
        name: 'Auth Endpoints',
        description: 'Authentication and authorization tests',
        userId: users[0]._id,
        requests: [
          {
            name: 'Login',
            method: 'POST',
            url: 'https://jsonplaceholder.typicode.com/posts',
            headers: new Map([['Content-Type', 'application/json']]),
            body: JSON.stringify({ title: 'Test', body: 'Test body', userId: 1 }),
            tests: [
              {
                type: 'status',
                operator: 'equals',
                value: '201',
              },
            ],
            order: 0,
          },
        ],
      },
      {
        name: 'Product API',
        description: 'Product management endpoints',
        userId: users[1]._id,
        requests: [],
      },
    ]);

    console.log(`✅ Created ${collections.length} collections`);

    // Create sample runs
    console.log('🏃 Creating sample runs...');
    const runs = await Run.create([
      {
        collectionId: collections[0]._id,
        collectionName: collections[0].name,
        userId: users[0]._id,
        status: 'passed',
        passedTests: 8,
        failedTests: 0,
        totalTests: 8,
        duration: 1234,
        startedAt: new Date(Date.now() - 1000 * 60 * 30),
        completedAt: new Date(Date.now() - 1000 * 60 * 29),
      },
      {
        collectionId: collections[1]._id,
        collectionName: collections[1].name,
        userId: users[0]._id,
        status: 'failed',
        passedTests: 3,
        failedTests: 2,
        totalTests: 5,
        duration: 856,
        startedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
        completedAt: new Date(Date.now() - 1000 * 60 * 60 * 2 + 856),
      },
      {
        collectionId: collections[2]._id,
        collectionName: collections[2].name,
        userId: users[1]._id,
        status: 'passed',
        passedTests: 12,
        failedTests: 0,
        totalTests: 12,
        duration: 2341,
        startedAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
        completedAt: new Date(Date.now() - 1000 * 60 * 60 * 5 + 2341),
      },
    ]);

    console.log(`✅ Created ${runs.length} runs`);

    console.log('\n✨ Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Users: ${users.length}`);
    console.log(`   Collections: ${collections.length}`);
    console.log(`   Runs: ${runs.length}`);
    console.log('\n🔑 Login credentials:');
    console.log('   Email: demo@example.com');
    console.log('   Password: Test123!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedData();

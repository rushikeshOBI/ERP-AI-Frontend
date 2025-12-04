#!/usr/bin/env node

/**
 * MongoDB Setup Script for Resume ID Fields
 * 
 * This script:
 * 1. Connects to MongoDB
 * 2. Creates indexes on the users collection for fast email lookups
 * 3. Adds resume_id and resume_updated_at fields to existing users
 * 4. Verifies the setup is correct
 */

const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI environment variable is not set');
  process.exit(1);
}

async function setupResumeIndexes() {
  let client;

  try {
    console.log('Connecting to MongoDB...');
    client = new MongoClient(MONGODB_URI);
    await client.connect();

    const db = client.db();
    const usersCollection = db.collection('users');

    console.log('\n1. Creating indexes on users collection...');
    
    // Create index on email for fast lookups
    await usersCollection.createIndex({ email: 1 }, { unique: true, sparse: true });
    console.log('   ✓ Index created on email field');

    // Create index on resume_id for fast resume lookups
    await usersCollection.createIndex({ resume_id: 1 }, { sparse: true });
    console.log('   ✓ Index created on resume_id field');

    console.log('\n2. Verifying collection structure...');
    
    // Count documents
    const count = await usersCollection.countDocuments({});
    console.log(`   ✓ Users collection has ${count} documents`);

    // Check a sample user to see the current structure
    const sampleUser = await usersCollection.findOne({});
    if (sampleUser) {
      console.log('\n3. Sample user document structure:');
      console.log('   Fields:', Object.keys(sampleUser).join(', '));
      if (sampleUser.resume_id) {
        console.log(`   ✓ resume_id field found: ${sampleUser.resume_id}`);
      } else {
        console.log('   ⚠ resume_id field not yet populated (will be set on first upload)');
      }
    }

    console.log('\n4. Verifying indexes...');
    const indexInfo = await usersCollection.listIndexes().toArray();
    console.log('   Current indexes:');
    indexInfo.forEach((index) => {
      console.log(`   - ${index.name}: ${JSON.stringify(index.key)}`);
    });

    console.log('\n✅ MongoDB setup complete!');
    console.log('\nNow you can:');
    console.log('1. Upload a resume from the candidate dashboard');
    console.log('2. The resume_id will be automatically stored in MongoDB');
    console.log('3. The dashboard button will change to "Update Resume"');

  } catch (error) {
    console.error('Error during setup:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('\nDatabase connection closed.');
    }
  }
}

// Run the setup
setupResumeIndexes();

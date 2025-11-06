/**
 * MongoDB Index Setup Script for Liked Candidates
 * 
 * Run this script to create the necessary indexes for optimal performance
 * 
 * Usage:
 * node scripts/setup-liked-candidates-indexes.js
 * 
 * Or using MongoDB shell:
 * mongosh "your_connection_string" < scripts/setup-liked-candidates-indexes.js
 */

// For MongoDB shell
if (typeof db !== 'undefined') {
  print('Creating indexes for likedCandidates collection...');
  
  // Create unique compound index to prevent duplicate likes
  db.likedCandidates.createIndex(
    { recruiterId: 1, "candidateData.email": 1 }, 
    { 
      unique: true,
      name: "unique_recruiter_candidate"
    }
  );
  print('✓ Created unique compound index on recruiterId and candidateData.email');
  
  // Create index for faster retrieval by recruiter
  db.likedCandidates.createIndex(
    { recruiterId: 1, likedAt: -1 },
    { name: "recruiter_liked_date" }
  );
  print('✓ Created index on recruiterId and likedAt');
  
  // Create index on recruiter email for reference
  db.likedCandidates.createIndex(
    { recruiterEmail: 1 },
    { name: "recruiter_email" }
  );
  print('✓ Created index on recruiterEmail');
  
  print('\nAll indexes created successfully!');
  print('\nYou can verify with: db.likedCandidates.getIndexes()');
}

// For Node.js execution
if (typeof require !== 'undefined') {
  const { MongoClient } = require('mongodb');
  
  // Load .env file if dotenv is available (optional)
  try {
    require('dotenv').config();
  } catch (e) {
    // dotenv not installed, that's okay - env vars might be set another way
  }
  
  async function setupIndexes() {
    if (!process.env.MONGODB_URI) {
      console.error('Error: MONGODB_URI environment variable is not set');
      process.exit(1);
    }
    
    const client = new MongoClient(process.env.MONGODB_URI);
    
    try {
      await client.connect();
      console.log('Connected to MongoDB');
      
      const db = client.db();
      const collection = db.collection('likedCandidates');
      
      console.log('\nCreating indexes for likedCandidates collection...');
      
      // Create unique compound index to prevent duplicate likes
      await collection.createIndex(
        { recruiterId: 1, "candidateData.email": 1 }, 
        { 
          unique: true,
          name: "unique_recruiter_candidate"
        }
      );
      console.log('✓ Created unique compound index on recruiterId and candidateData.email');
      
      // Create index for faster retrieval by recruiter
      await collection.createIndex(
        { recruiterId: 1, likedAt: -1 },
        { name: "recruiter_liked_date" }
      );
      console.log('✓ Created index on recruiterId and likedAt');
      
      // Create index on recruiter email for reference
      await collection.createIndex(
        { recruiterEmail: 1 },
        { name: "recruiter_email" }
      );
      console.log('✓ Created index on recruiterEmail');
      
      console.log('\n✅ All indexes created successfully!');
      
      // Display existing indexes
      const indexes = await collection.indexes();
      console.log('\nExisting indexes:');
      indexes.forEach(index => {
        console.log(`  - ${index.name}: ${JSON.stringify(index.key)}`);
      });
      
    } catch (error) {
      console.error('Error setting up indexes:', error);
      process.exit(1);
    } finally {
      await client.close();
      console.log('\nDisconnected from MongoDB');
    }
  }
  
  setupIndexes();
}

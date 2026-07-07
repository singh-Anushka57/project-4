import mongoose from 'mongoose';

let isMockMode = false;

// Mock database storage for fallback mode
export const mockDb = {
  users: [], // Array of { id, username, passwordHash, savedArticles: [] }
  savedArticles: [] // Array of { id, userId, title, description, source, url, imageUrl, summary, savedAt }
};

export const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/news-summarizer';
  
  try {
    // Set a timeout of 3 seconds to fail fast if MongoDB is not running
    mongoose.set('strictQuery', false);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000
    });
    console.log('MongoDB Connected successfully!');
  } catch (error) {
    console.error('--------------------------------------------------');
    console.error('MongoDB Connection Failed:', error.message);
    console.error('Starting backend in RESILIENT MOCK MODE (in-memory).');
    console.error('No database required. User signups and saved summaries will work temporarily in memory.');
    console.error('--------------------------------------------------');
    isMockMode = true;
  }
};

export const getMockMode = () => isMockMode;

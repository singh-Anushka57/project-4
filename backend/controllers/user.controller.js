import SavedArticle from '../models/SavedArticle.js';
import User from '../models/User.js';
import { getMockMode, mockDb } from '../config/db.js';

// GET /api/user/saved
export const getSavedArticles = async (req, res) => {
  const userId = req.user.id;

  try {
    const isMock = getMockMode();
    let savedList = [];

    if (isMock) {
      // Fetch mock saved articles
      savedList = mockDb.savedArticles
        .filter(art => art.userId === userId)
        .sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
    } else {
      // Fetch DB saved articles
      savedList = await SavedArticle.find({ userId }).sort({ savedAt: -1 });
    }

    return res.json(savedList);
  } catch (error) {
    console.error('Fetch saved articles error:', error);
    return res.status(500).json({ error: 'Failed to retrieve saved summaries' });
  }
};

// POST /api/user/saved
export const saveArticle = async (req, res) => {
  const userId = req.user.id;
  const { articleId, title, description, source, url, imageUrl, summary } = req.body;

  if (!title || !url || !summary) {
    return res.status(400).json({ error: 'Title, URL, and summary are required to save an article' });
  }

  try {
    const isMock = getMockMode();
    let savedRecord;

    if (isMock) {
      const mockId = (mockDb.savedArticles.length + 1).toString() + 'f9e8d7c6b5a4';
      savedRecord = {
        _id: mockId,
        userId,
        articleId: articleId || url, // fallback to url if missing
        title,
        description,
        source: source || 'Unknown Source',
        url,
        imageUrl,
        summary,
        savedAt: new Date().toISOString()
      };

      // Store in memory
      mockDb.savedArticles.push(savedRecord);

      // Find mock user and append saved articles
      const mockUser = mockDb.users.find(u => u._id === userId);
      if (mockUser) {
        mockUser.savedArticles.push(mockId);
      }
      
      console.log(`Mock summary saved for user ${userId}: "${title.substring(0, 30)}..."`);
    } else {
      // Check if user exists
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Check if this article was already saved by this user
      const existing = await SavedArticle.findOne({ userId, url });
      if (existing) {
        return res.status(400).json({ error: 'This article summary is already saved!' });
      }

      // Create new SavedArticle
      savedRecord = new SavedArticle({
        userId,
        articleId: articleId || url,
        title,
        description,
        source: source || 'Unknown Source',
        url,
        imageUrl,
        summary
      });

      await savedRecord.save();

      // Append to User model
      user.savedArticles.push(savedRecord._id);
      await user.save();
    }

    return res.status(201).json({
      message: 'Article summary saved successfully',
      savedArticle: savedRecord
    });

  } catch (error) {
    console.error('Save article error:', error);
    return res.status(500).json({ error: 'Failed to save summary' });
  }
};

import mongoose from 'mongoose';

const SavedArticleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  articleId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  source: {
    type: String
  },
  url: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String
  },
  summary: {
    type: String,
    required: true
  },
  savedAt: {
    type: Date,
    default: Date.now
  }
});

const SavedArticle = mongoose.models.SavedArticle || mongoose.model('SavedArticle', SavedArticleSchema);
export default SavedArticle;

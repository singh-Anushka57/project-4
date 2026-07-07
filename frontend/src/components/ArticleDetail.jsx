import React, { useState, useEffect } from 'react';
import { summarizeArticle, saveSummaryToDb } from '../services/api';

const ArticleDetail = ({ article, onOpenAuth, onShowToast }) => {
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Reset local states when active article changes
  useEffect(() => {
    setSummary('');
    setLoading(false);
    setError('');
    setIsSaved(false);
    
    // Check if user is logged in
    const checkLogin = () => {
      const token = localStorage.getItem('auth_token');
      setIsLoggedIn(!!token);
    };
    checkLogin();
    
    window.addEventListener('auth-change', checkLogin);
    return () => window.removeEventListener('auth-change', checkLogin);
  }, [article]);

  if (!article) {
    return (
      <div className="detail-panel glass-panel detail-empty" id="article-detail-empty">
        <svg 
          width="48" 
          height="48" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="1"
        >
          <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <h3>No Article Selected</h3>
        <p>Select an article card from the list to view its details and generate an AI summary.</p>
      </div>
    );
  }

  const handleSummarize = async () => {
    setLoading(true);
    setError('');
    setSummary('');
    
    try {
      // Use content or description or title for summarization
      const textToSummarize = article.content || article.description || article.title;
      console.log('Sending text for summarization:', textToSummarize.substring(0, 100));
      
      const res = await summarizeArticle(textToSummarize, article.title);
      setSummary(res);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to generate summary. Please check your API key configuration.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSummary = async () => {
    if (!isLoggedIn) {
      if (onShowToast) {
        onShowToast('Please log in to save summaries to your account.', 'info');
      }
      if (onOpenAuth) {
        onOpenAuth();
      }
      return;
    }

    try {
      await saveSummaryToDb(article, summary);
      setIsSaved(true);
      if (onShowToast) {
        onShowToast('Summary saved to "My Summaries" successfully!', 'success');
      }
    } catch (err) {
      console.error(err);
      if (onShowToast) {
        onShowToast(err.message || 'Failed to save summary.', 'error');
      }
    }
  };

  const parseSummaryPoints = (summaryText) => {
    if (!summaryText) return [];
    
    // Split by newlines, remove Markdown bullet indicators (*, -, numbers), and filter empty lines
    return summaryText
      .split('\n')
      .map(line => line.trim())
      .map(line => line.replace(/^[\*\-\d\.\s]+/, '')) // strip bullets (*, -) and lists (1., 2.)
      .filter(line => line.length > 0)
      .slice(0, 3); // restrict to max 3 bullet points
  };

  const summaryPoints = parseSummaryPoints(summary);

  // Format Date
  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, { 
        weekday: 'short',
        month: 'short', 
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return '';
    }
  };

  return (
    <div className="detail-panel glass-panel" id="article-detail-view">
      <div className="detail-header-meta">
        <span className="detail-source-badge">{article.source?.name || 'News Source'}</span>
        <span>{formatDate(article.publishedAt)}</span>
      </div>

      <h2 className="detail-title">{article.title}</h2>
      
      {article.author && (
        <p className="detail-author">By <strong>{article.author}</strong></p>
      )}

      {article.urlToImage && (
        <img 
          src={article.urlToImage} 
          alt={article.title} 
          className="detail-img"
          onError={(e) => {
            e.target.onerror = null;
            e.target.style.display = 'none';
          }}
        />
      )}

      <p className="detail-desc">{article.description || 'No summary text available.'}</p>

      <div className="detail-actions">
        <div className="detail-actions-row">
          <a 
            href={article.url} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="btn btn-secondary"
            id="read-full-article-btn"
          >
            Read Full Article
            <svg 
              width="14" 
              height="14" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
            >
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
          
          <button 
            className="btn btn-primary"
            onClick={handleSummarize}
            disabled={loading}
            id="summarize-article-btn"
          >
            {loading ? 'Summarizing...' : 'Summarize with AI'}
            <svg 
              width="14" 
              height="14" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
            >
              <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
              <polyline points="2 17 12 22 22 17"></polyline>
              <polyline points="2 12 12 17 22 12"></polyline>
            </svg>
          </button>
        </div>
      </div>

      {loading && (
        <div className="summary-container" style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ width: '30px', height: '30px', margin: '0 auto 10px auto' }}></div>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Analyzing text & generating AI summary...</span>
        </div>
      )}

      {error && (
        <div className="summary-container" style={{ borderColor: 'var(--color-error)', background: 'rgba(239, 68, 68, 0.08)' }}>
          <span className="summary-heading" style={{ color: 'var(--color-error)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            Summarization Failed
          </span>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{error}</p>
        </div>
      )}

      {summary && !loading && (
        <div className="summary-container" id="ai-summary-box">
          <h4 className="summary-heading">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            AI 3-Point Summary
          </h4>
          <ul className="summary-bullets">
            {summaryPoints.length > 0 ? (
              summaryPoints.map((point, index) => (
                <li key={index}>{point}</li>
              ))
            ) : (
              <li>{summary}</li>
            )}
          </ul>
          
          <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button 
              className={`btn ${isSaved ? 'btn-secondary' : 'btn-primary'}`}
              onClick={handleSaveSummary}
              disabled={isSaved}
              style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}
            >
              {isSaved ? 'Saved to Summaries ✔' : isLoggedIn ? 'Save Summary' : 'Sign In to Save'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ArticleDetail;

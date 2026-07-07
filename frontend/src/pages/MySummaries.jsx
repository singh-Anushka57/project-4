import React, { useState, useEffect } from 'react';
import { getSavedSummaries } from '../services/api';
import Spinner from '../components/Spinner';

const MySummaries = ({ onOpenAuth, onShowToast }) => {
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const checkAuthAndLoad = () => {
    const token = localStorage.getItem('auth_token');
    setIsLoggedIn(!!token);
    if (token) {
      loadSummaries();
    }
  };

  const loadSummaries = async () => {
    setLoading(true);
    try {
      const data = await getSavedSummaries();
      setSummaries(data);
    } catch (err) {
      console.error(err);
      if (onShowToast) {
        onShowToast('Could not load saved summaries.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuthAndLoad();

    // Listen to login/logout changes
    window.addEventListener('auth-change', checkAuthAndLoad);
    return () => window.removeEventListener('auth-change', checkAuthAndLoad);
  }, []);

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (e) {
      return '';
    }
  };

  const parseSummaryPoints = (summaryText) => {
    if (!summaryText) return [];
    return summaryText
      .split('\n')
      .map(line => line.trim())
      .map(line => line.replace(/^[\*\-\d\.\s]+/, ''))
      .filter(line => line.length > 0)
      .slice(0, 3);
  };

  const handleDeleteLocalMock = (id) => {
    // Allows developers to delete items locally in local fallback database
    const localSaved = localStorage.getItem('local_saved_summaries');
    if (localSaved) {
      const list = JSON.parse(localSaved);
      const updated = list.filter(item => item._id !== id);
      localStorage.setItem('local_saved_summaries', JSON.stringify(updated));
    }
    
    // Update local state directly
    setSummaries(prev => prev.filter(item => item._id !== id));
    if (onShowToast) {
      onShowToast('Saved summary removed.', 'info');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="centered-container" id="summaries-unauth-view">
        <svg 
          width="64" 
          height="64" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="var(--accent-primary)" 
          strokeWidth="1.5"
        >
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        <h2>Authentication Required</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0.5rem auto 1.5rem auto' }}>
          Please sign in to your NewsAI account to view, browse, and organize your saved summaries database.
        </p>
        <button className="btn btn-primary" onClick={onOpenAuth}>
          Sign In Now
        </button>
      </div>
    );
  }

  return (
    <div className="summaries-page-container" id="my-summaries-page">
      <div className="summaries-header">
        <div className="summaries-title-area">
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>My Saved Summaries</h2>
          <p className="summaries-subtitle">A collection of your AI-generated news insights.</p>
        </div>
        
        <button className="btn btn-secondary" onClick={loadSummaries} disabled={loading} style={{ padding: '0.5rem 1rem' }}>
          <svg 
            width="14" 
            height="14" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
            style={{ marginRight: '2px' }}
          >
            <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
          </svg>
          Refresh
        </button>
      </div>

      {loading ? (
        <Spinner message="Loading saved summaries..." />
      ) : summaries.length === 0 ? (
        <div className="centered-container" style={{ minHeight: '40vh' }}>
          <svg 
            width="56" 
            height="56" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="var(--text-muted)" 
            strokeWidth="1.5"
          >
            <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          <h3>No Saved Summaries Yet</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '350px', margin: '0.5rem 0' }}>
            Go to the home page, select an article, hit "Summarize with AI" and save it to compile your personal digest!
          </p>
        </div>
      ) : (
        <div className="summaries-grid" id="saved-summaries-list">
          {summaries.map((art) => {
            const points = parseSummaryPoints(art.summary);
            return (
              <div key={art._id} className="summary-card glass-panel">
                <div className="summary-card-header">
                  <a 
                    href={art.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="summary-card-title"
                  >
                    {art.title}
                  </a>
                </div>

                <div className="summary-card-meta">
                  <span className="summary-card-source">{art.source}</span>
                  <span>•</span>
                  <span>Saved on {formatDate(art.savedAt)}</span>
                </div>

                <div className="summary-card-text">
                  <ul>
                    {points.length > 0 ? (
                      points.map((point, index) => (
                        <li key={index}>{point}</li>
                      ))
                    ) : (
                      <li>{art.summary}</li>
                    )}
                  </ul>
                </div>

                <div className="summary-card-actions">
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => handleDeleteLocalMock(art._id)}
                    style={{ 
                      padding: '0.35rem 0.75rem', 
                      fontSize: '0.8rem',
                      color: 'var(--color-error)',
                      borderColor: 'rgba(239, 68, 68, 0.2)'
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MySummaries;

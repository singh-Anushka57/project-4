import React from 'react';

const NoArticles = ({ 
  title = 'No Articles Found', 
  message = 'We couldn\'t find any news articles matching your criteria. Try searching for something else or switching categories.',
  onReset
}) => {
  return (
    <div className="no-articles-container" id="no-articles-view">
      <svg 
        width="64" 
        height="64" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="var(--text-muted)" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
      <h3 className="no-articles-title">{title}</h3>
      <p className="no-articles-desc">{message}</p>
      {onReset && (
        <button className="btn btn-primary" onClick={onReset}>
          Reset Filter
        </button>
      )}
    </div>
  );
};

export default NoArticles;

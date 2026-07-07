import React from 'react';

const ArticleCard = ({ article, isSelected, onClick }) => {
  const { title, description, urlToImage, source, publishedAt } = article;

  // Format Date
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

  return (
    <article 
      className={`article-card ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
    >
      <div className="card-img-wrapper">
        {urlToImage ? (
          <img 
            src={urlToImage} 
            alt={title} 
            className="card-img" 
            loading="lazy"
            onError={(e) => {
              // If image fails to load, replace it with a styled placeholder
              e.target.onerror = null;
              e.target.style.display = 'none';
              e.target.parentNode.innerHTML = `
                <div class="card-img-placeholder">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="2"><path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9m9 9H3m9 9a9 9 0 0 1-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9"></path></svg>
                  <span>NewsAI</span>
                </div>
              `;
            }}
          />
        ) : (
          <div className="card-img-placeholder">
            <svg 
              width="24" 
              height="24" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="var(--text-muted)" 
              strokeWidth="2"
            >
              <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
              <line x1="7" y1="2" x2="7" y2="22" />
              <line x1="17" y1="2" x2="17" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <line x1="2" y1="7" x2="7" y2="7" />
              <line x1="2" y1="17" x2="7" y2="17" />
              <line x1="17" y1="17" x2="22" y2="17" />
              <line x1="17" y1="7" x2="22" y2="7" />
            </svg>
            <span>NewsAI</span>
          </div>
        )}
      </div>

      <div className="card-content">
        <div className="card-meta">
          <span className="card-source">{source?.name || 'News'}</span>
          <span>{formatDate(publishedAt)}</span>
        </div>
        <h3 className="card-title">{title}</h3>
        <p className="card-desc">{description || 'No description available for this headline.'}</p>
      </div>
    </article>
  );
};

export default ArticleCard;

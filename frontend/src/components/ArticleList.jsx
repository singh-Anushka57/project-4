import React from 'react';
import ArticleCard from './ArticleCard';
import NoArticles from './NoArticles';

const ArticleList = ({ articles, selectedArticle, onSelectArticle, loading, onReset }) => {
  if (loading) {
    return (
      <div className="articles-grid" id="articles-loading-grid">
        {[...Array(6)].map((_, idx) => (
          <div key={idx} className="skeleton-card">
            <div className="skeleton-animation"></div>
            <div className="skeleton-image"></div>
            <div className="skeleton-text skeleton-title" style={{ marginTop: '1.25rem' }}></div>
            <div className="skeleton-text skeleton-desc"></div>
            <div className="skeleton-text skeleton-desc-short"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!articles || articles.length === 0) {
    return <NoArticles onReset={onReset} />;
  }

  return (
    <div className="articles-grid" id="articles-list-grid">
      {articles.map((article) => (
        <ArticleCard
          key={article.id}
          article={article}
          isSelected={selectedArticle && selectedArticle.id === article.id}
          onClick={() => onSelectArticle(article)}
        />
      ))}
    </div>
  );
};

export default ArticleList;

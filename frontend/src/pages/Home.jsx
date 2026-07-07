import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchArticles } from '../services/api';
import CategoryTabs from '../components/CategoryTabs';
import ArticleList from '../components/ArticleList';
import ArticleDetail from '../components/ArticleDetail';

const Home = ({ onOpenAuth, onShowToast }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchParam = searchParams.get('search') || '';

  const [articles, setArticles] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [category, setCategory] = useState('general');
  const [loading, setLoading] = useState(false);

  // Sync state with URL search query or category
  useEffect(() => {
    const loadNews = async () => {
      setLoading(true);
      setSelectedArticle(null); // Reset selection
      try {
        const data = await fetchArticles(searchParam ? '' : category, searchParam);
        setArticles(data);
        if (data.length > 0) {
          // Auto select first article on desktop
          setSelectedArticle(data[0]);
        }
      } catch (err) {
        console.error('Failed to load news articles', err);
        setArticles([]);
        if (onShowToast) {
          onShowToast('Could not fetch latest articles. Using offline catalog.', 'error');
        }
      } finally {
        setLoading(false);
      }
    };

    loadNews();
  }, [category, searchParam]);

  const handleSelectCategory = (catId) => {
    // If there is an active search, clear search query params from URL
    if (searchParam) {
      setSearchParams({});
    }
    setCategory(catId);
  };

  const handleResetFilters = () => {
    setSearchParams({});
    setCategory('general');
  };

  return (
    <div className="home-container" id="home-dashboard-page">
      {/* Category Tabs (only shown when not performing a search query) */}
      {!searchParam ? (
        <CategoryTabs 
          activeCategory={category} 
          onSelectCategory={handleSelectCategory} 
        />
      ) : (
        <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={handleResetFilters} style={{ padding: '0.45rem 1rem', borderRadius: '20px' }}>
            &larr; Back to Categories
          </button>
          <span style={{ color: 'var(--text-secondary)' }}>
            Search results for: <strong>"{searchParam}"</strong>
          </span>
        </div>
      )}

      {/* Responsive Home Grid Layout */}
      <div className="home-layout">
        {/* Left Side: Article List */}
        <div className="list-section">
          <ArticleList
            articles={articles}
            selectedArticle={selectedArticle}
            onSelectArticle={setSelectedArticle}
            loading={loading}
            onReset={handleResetFilters}
          />
        </div>

        {/* Right Side: Article Details (sticky) */}
        <div className="detail-section">
          <ArticleDetail
            article={selectedArticle}
            onOpenAuth={onOpenAuth}
            onShowToast={onShowToast}
          />
        </div>
      </div>
    </div>
  );
};

export default Home;

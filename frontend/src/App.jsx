import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import MySummaries from './pages/MySummaries';
import AuthModal from './components/AuthModal';

const App = () => {
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });

  // Function to trigger a toast message
  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
  };

  // Auto-hide toast after 4 seconds
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast((prev) => ({ ...prev, show: false }));
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  return (
    <div className="app-container">
      {/* Fixed Navbar */}
      <Navbar 
        onOpenAuth={() => setAuthOpen(true)} 
        onSearch={null} // Controlled implicitly via URL parameter in Home page
      />

      {/* Pages Container */}
      <main className="main-content">
        <Routes>
          <Route 
            path="/" 
            element={
              <Home 
                onOpenAuth={() => setAuthOpen(true)} 
                onShowToast={showToast} 
              />
            } 
          />
          <Route 
            path="/summaries" 
            element={
              <MySummaries 
                onOpenAuth={() => setAuthOpen(true)} 
                onShowToast={showToast} 
              />
            } 
          />
        </Routes>
      </main>

      {/* Auth Overlay Modal */}
      <AuthModal 
        isOpen={authOpen} 
        onClose={() => setAuthOpen(false)} 
        onShowToast={showToast}
      />

      {/* Global Action Toast Notification */}
      {toast.show && (
        <div className={`toast toast-${toast.type}`} id="global-toast">
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
};

export default App;

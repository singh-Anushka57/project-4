import React from 'react';

const Spinner = ({ message = 'Loading...' }) => {
  return (
    <div className="spinner-container" id="loading-spinner">
      <div className="spinner"></div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: 500 }}>
        {message}
      </p>
    </div>
  );
};

export default Spinner;

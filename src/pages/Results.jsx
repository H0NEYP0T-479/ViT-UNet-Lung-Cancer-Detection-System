import React, { useState, useEffect } from 'react';

const Results = () => {
  const [results, setResults] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    // Load results from localStorage or API
    const savedResults = localStorage.getItem('predictions');
    if (savedResults) {
      setResults(JSON.parse(savedResults));
    }
  }, []);

  const filteredResults = results.filter(r => {
    if (filter === 'all') return true;
    if (filter === 'cancer') return r.classification?.predicted_class === 'Cancer';
    if (filter === 'normal') return r.classification?.predicted_class === 'Normal';
    return true;
  });

  return (
    <div className="page results-page">
      <h1>Results History</h1>
      
      <div className="filter-section">
        <button 
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          All ({results.length})
        </button>
        <button 
          className={filter === 'cancer' ? 'active' : ''}
          onClick={() => setFilter('cancer')}
        >
          Cancer ({results.filter(r => r.classification?.predicted_class === 'Cancer').length})
        </button>
        <button 
          className={filter === 'normal' ? 'active' : ''}
          onClick={() => setFilter('normal')}
        >
          Normal ({results.filter(r => r.classification?.predicted_class === 'Normal').length})
        </button>
      </div>

      <div className="results-list">
        {filteredResults.length === 0 ? (
          <p>No results found</p>
        ) : (
          filteredResults.map((result, idx) => (
            <div key={idx} className="result-item">
              <h3>Result {idx + 1}</h3>
              <p>Prediction: <strong>{result.classification?.predicted_class}</strong></p>
              <p>Confidence: {(result.classification?.confidence * 100).toFixed(2)}%</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Results;

import React from 'react';

const ResultDisplay = ({ result }) => {
  if (!result) {
    return <div className="result-display">No results to display</div>;
  }

  const { classification, segmentation } = result;

  return (
    <div className="result-display">
      <h3>Analysis Results</h3>
      
      {classification && (
        <div className="classification-results">
          <h4>Classification Result</h4>
          <div className={`result-box ${classification.predicted_class.toLowerCase()}`}>
            <p className="classification">
              <strong>Prediction:</strong> {classification.predicted_class}
            </p>
            <p className="confidence">
              <strong>Confidence:</strong> {(classification.confidence * 100).toFixed(2)}%
            </p>
          </div>
        </div>
      )}

      {segmentation && (
        <div className="segmentation-results">
          <h4>Segmentation Result</h4>
          <p>Mask shape: {segmentation.shape.join(' x ')}</p>
        </div>
      )}
    </div>
  );
};

export default ResultDisplay;

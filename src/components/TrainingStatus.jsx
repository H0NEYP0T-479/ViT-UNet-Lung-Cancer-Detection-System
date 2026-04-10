import React, { useState, useEffect } from 'react';

const TrainingStatus = () => {
  const [trainingStatus, setTrainingStatus] = useState({
    is_training: false,
    progress: 0,
    epoch: 0,
    total_epochs: 0,
    loss: 0,
    accuracy: 0
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let interval;
    
    if (trainingStatus.is_training) {
      interval = setInterval(async () => {
        try {
          const response = await fetch('http://localhost:5000/api/train/status');
          const data = await response.json();
          setTrainingStatus(data);
        } catch (error) {
          console.error('Error fetching training status:', error);
        }
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [trainingStatus.is_training]);

  const handleStartTraining = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/train/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          epochs: 50,
          batch_size: 32,
          learning_rate: 0.001,
          model_type: 'vit'
        })
      });

      const data = await response.json();
      if (response.ok) {
        setTrainingStatus(prev => ({ ...prev, is_training: true }));
      }
    } catch (error) {
      console.error('Error starting training:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStopTraining = async () => {
    try {
      await fetch('http://localhost:5000/api/train/stop', {
        method: 'POST'
      });
      setTrainingStatus(prev => ({ ...prev, is_training: false }));
    } catch (error) {
      console.error('Error stopping training:', error);
    }
  };

  return (
    <div className="training-status">
      <h3>Training Status</h3>
      
      <div className="status-info">
        <p>Status: <strong>{trainingStatus.is_training ? 'Training in progress...' : 'Idle'}</strong></p>
        
        {trainingStatus.is_training && (
          <>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${trainingStatus.progress}%` }}
              >
                {trainingStatus.progress}%
              </div>
            </div>
            
            <div className="training-metrics">
              <p>Epoch: {trainingStatus.epoch} / {trainingStatus.total_epochs}</p>
              <p>Loss: {trainingStatus.loss.toFixed(4)}</p>
              <p>Accuracy: {trainingStatus.accuracy.toFixed(2)}%</p>
            </div>
          </>
        )}
      </div>

      <div className="training-controls">
        <button 
          onClick={handleStartTraining}
          disabled={trainingStatus.is_training || loading}
          className="btn-primary"
        >
          Start Training
        </button>
        
        <button 
          onClick={handleStopTraining}
          disabled={!trainingStatus.is_training}
          className="btn-danger"
        >
          Stop Training
        </button>
      </div>
    </div>
  );
};

export default TrainingStatus;

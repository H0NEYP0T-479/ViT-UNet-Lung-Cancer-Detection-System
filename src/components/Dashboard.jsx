import React, { useState, useEffect } from 'react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPredictions: 0,
    accuracy: 0,
    modelsLoaded: false,
    systemStatus: 'loading'
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/health');
        const data = await response.json();
        
        setStats(prev => ({
          ...prev,
          systemStatus: data.status,
          modelsLoaded: true
        }));
      } catch (error) {
        console.error('Error fetching stats:', error);
        setStats(prev => ({
          ...prev,
          systemStatus: 'error'
        }));
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        <h2>System Dashboard</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>System Status</h3>
            <p className={`status ${stats.systemStatus}`}>
              {stats.systemStatus === 'healthy' ? '✓ Running' : 'Loading...'}
            </p>
          </div>
          
          <div className="stat-card">
            <h3>Models</h3>
            <p>{stats.modelsLoaded ? '✓ Loaded' : 'Loading...'}</p>
          </div>
          
          <div className="stat-card">
            <h3>Total Predictions</h3>
            <p>{stats.totalPredictions}</p>
          </div>
          
          <div className="stat-card">
            <h3>System Accuracy</h3>
            <p>{stats.accuracy}%</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

import React, { useRef } from 'react';
import { useData } from '../context/DataContext';
import { exportToJSON, importFromJSON } from '../utils/helpers';

function DataManager({ isOpen, onClose }) {
  const fileInputRef = useRef(null);
  const { 
    problems, features, personas, painPoints, prds, competitors, metrics,
    setProblems, setFeatures, setPersonas, setPainPoints, setPrds, setCompetitors, setMetrics
  } = useData();

  const handleExport = () => {
    const data = {
      problems,
      features,
      personas,
      painPoints,
      prds,
      competitors,
      metrics
    };
    exportToJSON(data, 'pm-toolkit-backup');
    onClose();
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const data = await importFromJSON(file);
      
      // Merge or replace data
      if (data.problems) setProblems(data.problems);
      if (data.features) setFeatures(data.features);
      if (data.personas) setPersonas(data.personas);
      if (data.painPoints) setPainPoints(data.painPoints);
      if (data.prds) setPrds(data.prds);
      if (data.competitors) setCompetitors(data.competitors);
      if (data.metrics) setMetrics(data.metrics);
      
      alert('Data imported successfully!');
      onClose();
    } catch (error) {
      alert('Failed to import data: ' + error.message);
    }
    
    // Reset file input
    e.target.value = '';
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      setProblems([]);
      setFeatures([]);
      setPersonas([]);
      setPainPoints([]);
      setPrds([]);
      setCompetitors([]);
      setMetrics([]);
      localStorage.clear();
      alert('All data cleared!');
      onClose();
    }
  };

  const stats = [
    { label: 'Problems', count: problems.length, icon: '🔍' },
    { label: 'Features', count: features.length, icon: '✨' },
    { label: 'Personas', count: personas.length, icon: '👥' },
    { label: 'Pain Points', count: painPoints.length, icon: '😣' },
    { label: 'PRDs', count: prds.length, icon: '📝' },
    { label: 'Competitors', count: competitors.length, icon: '⚔️' },
    { label: 'Metrics', count: metrics.length, icon: '📉' },
  ];

  const totalItems = stats.reduce((sum, s) => sum + s.count, 0);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h2>Data Management</h2>
          <button className="btn btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="data-stats">
            <h4 style={{ marginBottom: '12px', color: 'var(--text-muted)' }}>Current Data ({totalItems} total items)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              {stats.map((stat, index) => (
                <div 
                  key={index} 
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    padding: '8px 12px',
                    background: 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-md)'
                  }}
                >
                  <span>{stat.icon}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{stat.label}</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 600 }}>{stat.count}</span>
                </div>
              ))}
            </div>
          </div>

          <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid var(--border-color)' }} />

          <div className="data-actions">
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ marginBottom: '8px' }}>Export Data</h4>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Download all your PM Toolkit data as a JSON file for backup or transfer.
              </p>
              <button className="btn btn-primary" onClick={handleExport} style={{ width: '100%' }}>
                📥 Export to JSON
              </button>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ marginBottom: '8px' }}>Import Data</h4>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Import data from a previously exported JSON file.
              </p>
              <input
                type="file"
                ref={fileInputRef}
                accept=".json"
                onChange={handleImport}
                style={{ display: 'none' }}
              />
              <button 
                className="btn btn-secondary" 
                onClick={() => fileInputRef.current?.click()}
                style={{ width: '100%' }}
              >
                📤 Import from JSON
              </button>
            </div>

            <div>
              <h4 style={{ marginBottom: '8px', color: 'var(--danger)' }}>Danger Zone</h4>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Permanently delete all data. This cannot be undone.
              </p>
              <button 
                className="btn btn-danger" 
                onClick={handleClearData}
                style={{ width: '100%' }}
              >
                🗑️ Clear All Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DataManager;

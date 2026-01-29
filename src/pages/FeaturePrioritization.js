import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useActivity } from '../context/ActivityContext';
import { useToast } from '../components/Toast';

function FeaturePrioritization() {
  const { features, addFeature, updateFeature, deleteFeature } = useData();
  const { logActivity } = useActivity();
  const { success, info } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [editingFeature, setEditingFeature] = useState(null);
  const [sortBy, setSortBy] = useState('rice');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    reach: 100,
    impact: 3,
    confidence: 80,
    effort: 1,
    category: 'feature',
    notes: '',
  });

  const calculateRICE = (feature) => {
    return ((feature.reach * feature.impact * (feature.confidence / 100)) / feature.effort).toFixed(1);
  };

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const featureData = {
      ...formData,
      reach: parseInt(formData.reach),
      impact: parseInt(formData.impact),
      confidence: parseInt(formData.confidence),
      effort: parseFloat(formData.effort),
    };

    if (editingFeature) {
      updateFeature(editingFeature.id, featureData);
      logActivity('Updated', 'feature', editingFeature.id, formData.name);
      success('Feature updated successfully!');
    } else {
      addFeature(featureData);
      logActivity('Created', 'feature', null, formData.name);
      success('Feature added successfully!');
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      reach: 100,
      impact: 3,
      confidence: 80,
      effort: 1,
      category: 'feature',
      notes: '',
    });
    setShowModal(false);
    setEditingFeature(null);
  };

  const handleEdit = (feature) => {
    setEditingFeature(feature);
    setFormData({
      name: feature.name,
      description: feature.description || '',
      reach: feature.reach,
      impact: feature.impact,
      confidence: feature.confidence,
      effort: feature.effort,
      category: feature.category || 'feature',
      notes: feature.notes || '',
    });
    setShowModal(true);
  };

  const handleDelete = (id, name) => {
    if (window.confirm('Are you sure you want to delete this feature?')) {
      deleteFeature(id);
      logActivity('Deleted', 'feature', id, name);
      info('Feature deleted');
    }
  };

  // Sort features
  const sortedFeatures = [...features].sort((a, b) => {
    switch (sortBy) {
      case 'rice':
        return parseFloat(calculateRICE(b)) - parseFloat(calculateRICE(a));
      case 'reach':
        return b.reach - a.reach;
      case 'impact':
        return b.impact - a.impact;
      case 'effort':
        return a.effort - b.effort;
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  const getScoreClass = (score) => {
    if (score >= 100) return 'score-high';
    if (score >= 30) return 'score-medium';
    return 'score-low';
  };

  const impactLabels = {
    1: 'Minimal (1x)',
    2: 'Low (2x)',
    3: 'Medium (3x)',
    4: 'High (4x)',
    5: 'Massive (5x)',
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>📈 Feature Prioritization</h1>
        <p>Use RICE scoring to prioritize your product backlog objectively</p>
      </div>

      {/* RICE Explanation */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Understanding RICE Scoring</h3>
            <p className="card-subtitle">A data-driven framework for feature prioritization</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Add Feature
          </button>
        </div>
        <div className="grid grid-4">
          <div style={{ padding: 16, background: '#eef2ff', borderRadius: 'var(--radius-md)' }}>
            <strong style={{ color: 'var(--primary)' }}>R - Reach</strong>
            <p style={{ fontSize: 13, marginTop: 4 }}>How many users will this impact per quarter?</p>
          </div>
          <div style={{ padding: 16, background: '#ecfeff', borderRadius: 'var(--radius-md)' }}>
            <strong style={{ color: 'var(--secondary)' }}>I - Impact</strong>
            <p style={{ fontSize: 13, marginTop: 4 }}>How much will this move the needle? (1-5)</p>
          </div>
          <div style={{ padding: 16, background: '#f0fdf4', borderRadius: 'var(--radius-md)' }}>
            <strong style={{ color: 'var(--success)' }}>C - Confidence</strong>
            <p style={{ fontSize: 13, marginTop: 4 }}>How confident are you in your estimates?</p>
          </div>
          <div style={{ padding: 16, background: '#fffbeb', borderRadius: 'var(--radius-md)' }}>
            <strong style={{ color: 'var(--warning)' }}>E - Effort</strong>
            <p style={{ fontSize: 13, marginTop: 4 }}>Person-months of work required</p>
          </div>
        </div>
        <div style={{ marginTop: 16, padding: 16, background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <code style={{ fontSize: 18 }}>RICE Score = (Reach × Impact × Confidence) ÷ Effort</code>
        </div>
      </div>

      {/* Features Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Feature Backlog</h3>
            <p className="card-subtitle">{features.length} features prioritized</p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>Sort by:</span>
            <select className="form-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ width: 'auto' }}>
              <option value="rice">RICE Score</option>
              <option value="reach">Reach</option>
              <option value="impact">Impact</option>
              <option value="effort">Effort (Low to High)</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>

        {sortedFeatures.length > 0 ? (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 40 }}>#</th>
                  <th>Feature</th>
                  <th>Category</th>
                  <th style={{ textAlign: 'center' }}>Reach</th>
                  <th style={{ textAlign: 'center' }}>Impact</th>
                  <th style={{ textAlign: 'center' }}>Confidence</th>
                  <th style={{ textAlign: 'center' }}>Effort</th>
                  <th style={{ textAlign: 'center' }}>RICE Score</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedFeatures.map((feature, index) => {
                  const riceScore = calculateRICE(feature);
                  return (
                    <tr key={feature.id}>
                      <td style={{ color: 'var(--gray-400)', fontWeight: 500 }}>{index + 1}</td>
                      <td>
                        <strong>{feature.name}</strong>
                        {feature.description && (
                          <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>
                            {feature.description.substring(0, 60)}...
                          </p>
                        )}
                      </td>
                      <td>
                        <span className={`badge badge-${feature.category === 'feature' ? 'primary' : feature.category === 'improvement' ? 'success' : feature.category === 'bug' ? 'danger' : 'gray'}`}>
                          {feature.category}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>{feature.reach.toLocaleString()}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span title={impactLabels[feature.impact]}>{feature.impact}x</span>
                      </td>
                      <td style={{ textAlign: 'center' }}>{feature.confidence}%</td>
                      <td style={{ textAlign: 'center' }}>{feature.effort} PM</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`score ${getScoreClass(parseFloat(riceScore))}`}>
                          {riceScore}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(feature)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(feature.id, feature.name)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">📈</div>
            <h3>No features in your backlog</h3>
            <p>Start by adding features you want to prioritize</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>Add Feature</button>
          </div>
        )}
      </div>

      {/* Summary Stats */}
      {features.length > 0 && (
        <div className="grid grid-4">
          <div className="stat-card">
            <div className="stat-value">{features.length}</div>
            <div className="stat-label">Total Features</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {sortedFeatures[0] ? calculateRICE(sortedFeatures[0]) : 0}
            </div>
            <div className="stat-label">Highest RICE Score</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {features.reduce((sum, f) => sum + f.effort, 0).toFixed(1)}
            </div>
            <div className="stat-label">Total Effort (PM)</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {features.reduce((sum, f) => sum + f.reach, 0).toLocaleString()}
            </div>
            <div className="stat-label">Total Reach</div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h3 className="modal-title">{editingFeature ? 'Edit Feature' : 'Add New Feature'}</h3>
              <button className="modal-close" onClick={resetForm}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Feature Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="e.g., User onboarding redesign"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-textarea"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Brief description of the feature..."
                    rows={2}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                  >
                    <option value="feature">New Feature</option>
                    <option value="improvement">Improvement</option>
                    <option value="bug">Bug Fix</option>
                    <option value="tech-debt">Tech Debt</option>
                  </select>
                </div>

                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Reach (users per quarter)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.reach}
                      onChange={(e) => handleInputChange('reach', e.target.value)}
                      min="1"
                      placeholder="e.g., 1000"
                    />
                    <p className="form-hint">How many users will this impact?</p>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Impact (1-5)</label>
                    <select
                      className="form-select"
                      value={formData.impact}
                      onChange={(e) => handleInputChange('impact', e.target.value)}
                    >
                      <option value="1">1 - Minimal</option>
                      <option value="2">2 - Low</option>
                      <option value="3">3 - Medium</option>
                      <option value="4">4 - High</option>
                      <option value="5">5 - Massive</option>
                    </select>
                    <p className="form-hint">How much will this move the needle?</p>
                  </div>
                </div>

                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Confidence ({formData.confidence}%)</label>
                    <div className="slider-container">
                      <input
                        type="range"
                        className="slider"
                        min="10"
                        max="100"
                        step="10"
                        value={formData.confidence}
                        onChange={(e) => handleInputChange('confidence', e.target.value)}
                      />
                      <span className="slider-value">{formData.confidence}%</span>
                    </div>
                    <p className="form-hint">How confident in your estimates?</p>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Effort (person-months)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.effort}
                      onChange={(e) => handleInputChange('effort', e.target.value)}
                      min="0.1"
                      step="0.1"
                      placeholder="e.g., 2"
                    />
                    <p className="form-hint">How much work is required?</p>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-textarea"
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    placeholder="Any additional context or assumptions..."
                    rows={2}
                  />
                </div>

                {/* Live RICE Preview */}
                <div style={{ padding: 16, background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: 'var(--gray-500)', marginBottom: 8 }}>Calculated RICE Score</div>
                  <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--primary)' }}>
                    {calculateRICE(formData)}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingFeature ? 'Update Feature' : 'Add Feature'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default FeaturePrioritization;

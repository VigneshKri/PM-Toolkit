import React, { useState } from 'react';
import { useData } from '../context/DataContext';

const METRIC_CATEGORIES = [
  { id: 'acquisition', name: 'Acquisition', icon: '📥', color: '#6366f1' },
  { id: 'activation', name: 'Activation', icon: '✨', color: '#22c55e' },
  { id: 'retention', name: 'Retention', icon: '🔄', color: '#0ea5e9' },
  { id: 'revenue', name: 'Revenue', icon: '💰', color: '#f59e0b' },
  { id: 'referral', name: 'Referral', icon: '📣', color: '#ec4899' },
  { id: 'engagement', name: 'Engagement', icon: '💡', color: '#8b5cf6' },
];

const METRIC_TEMPLATES = [
  { name: 'Monthly Active Users (MAU)', category: 'engagement', unit: 'users' },
  { name: 'Daily Active Users (DAU)', category: 'engagement', unit: 'users' },
  { name: 'Customer Acquisition Cost (CAC)', category: 'acquisition', unit: '$' },
  { name: 'Customer Lifetime Value (LTV)', category: 'revenue', unit: '$' },
  { name: 'Churn Rate', category: 'retention', unit: '%' },
  { name: 'Net Promoter Score (NPS)', category: 'referral', unit: 'score' },
  { name: 'Conversion Rate', category: 'activation', unit: '%' },
  { name: 'Monthly Recurring Revenue (MRR)', category: 'revenue', unit: '$' },
  { name: 'Average Revenue Per User (ARPU)', category: 'revenue', unit: '$' },
  { name: 'Time to Value', category: 'activation', unit: 'days' },
  { name: 'Feature Adoption Rate', category: 'activation', unit: '%' },
  { name: 'Session Duration', category: 'engagement', unit: 'minutes' },
];

const DEFAULT_METRIC = {
  name: '',
  category: 'engagement',
  description: '',
  currentValue: '',
  targetValue: '',
  unit: '',
  trackingFrequency: 'monthly',
  dataSource: '',
  owner: '',
  history: [],
};

function MetricsTracker() {
  const { metrics, addMetric, updateMetric, deleteMetric } = useData();
  const [showModal, setShowModal] = useState(false);
  const [editingMetric, setEditingMetric] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_METRIC);
  const [filter, setFilter] = useState('all');
  const [showAddValueModal, setShowAddValueModal] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState(null);
  const [newValue, setNewValue] = useState('');

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const metricData = {
      ...formData,
      currentValue: parseFloat(formData.currentValue) || 0,
      targetValue: parseFloat(formData.targetValue) || 0,
    };

    if (editingMetric) {
      updateMetric(editingMetric.id, metricData);
    } else {
      addMetric(metricData);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData(DEFAULT_METRIC);
    setShowModal(false);
    setEditingMetric(null);
  };

  const handleEdit = (metric) => {
    setEditingMetric(metric);
    setFormData(metric);
    setShowModal(true);
  };

  const handleAddValue = (metric) => {
    setSelectedMetric(metric);
    setNewValue('');
    setShowAddValueModal(true);
  };

  const submitNewValue = () => {
    if (!newValue || !selectedMetric) return;
    
    const history = selectedMetric.history || [];
    const updatedHistory = [
      ...history,
      { value: parseFloat(newValue), date: new Date().toISOString() }
    ];
    
    updateMetric(selectedMetric.id, {
      currentValue: parseFloat(newValue),
      history: updatedHistory,
    });
    
    setShowAddValueModal(false);
    setSelectedMetric(null);
    setNewValue('');
  };

  const applyTemplate = (template) => {
    setFormData({
      ...formData,
      name: template.name,
      category: template.category,
      unit: template.unit,
    });
  };

  // Calculate progress
  const calculateProgress = (current, target) => {
    if (!target || target === 0) return 0;
    return Math.min(100, Math.round((current / target) * 100));
  };

  // Filter metrics
  const filteredMetrics = filter === 'all' 
    ? metrics 
    : metrics.filter(m => m.category === filter);

  // Group by category
  const groupedMetrics = METRIC_CATEGORIES.map(cat => ({
    ...cat,
    metrics: metrics.filter(m => m.category === cat.id),
  }));

  // Get category info
  const getCategoryInfo = (categoryId) => METRIC_CATEGORIES.find(c => c.id === categoryId) || METRIC_CATEGORIES[5];

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>📉 Metrics Tracker</h1>
        <p>Define, track, and visualize your product's key performance indicators</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eef2ff' }}>📊</div>
          <div className="stat-value">{metrics.length}</div>
          <div className="stat-label">Total Metrics</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dcfce7' }}>✅</div>
          <div className="stat-value">
            {metrics.filter(m => calculateProgress(m.currentValue, m.targetValue) >= 100).length}
          </div>
          <div className="stat-label">On Target</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>⚠️</div>
          <div className="stat-value">
            {metrics.filter(m => {
              const progress = calculateProgress(m.currentValue, m.targetValue);
              return progress >= 50 && progress < 100;
            }).length}
          </div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2' }}>🚨</div>
          <div className="stat-value">
            {metrics.filter(m => calculateProgress(m.currentValue, m.targetValue) < 50).length}
          </div>
          <div className="stat-label">Needs Attention</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <h3 className="card-title">Your Metrics</h3>
            <select 
              className="form-select" 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="all">All Categories</option>
              {METRIC_CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Add Metric
          </button>
        </div>

        {filteredMetrics.length > 0 ? (
          <div className="grid grid-2">
            {filteredMetrics.map((metric) => {
              const category = getCategoryInfo(metric.category);
              const progress = calculateProgress(metric.currentValue, metric.targetValue);
              const trend = metric.history?.length > 1
                ? metric.history[metric.history.length - 1].value - metric.history[metric.history.length - 2].value
                : 0;
              
              return (
                <div 
                  key={metric.id} 
                  className="feature-card"
                  style={{ cursor: 'default' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 24 }}>{category.icon}</span>
                      <div>
                        <h3 style={{ margin: 0, fontSize: 16 }}>{metric.name}</h3>
                        <span className="badge" style={{ background: `${category.color}20`, color: category.color, marginTop: 4 }}>
                          {category.name}
                        </span>
                      </div>
                    </div>
                    {trend !== 0 && (
                      <span style={{ 
                        color: trend > 0 ? 'var(--success)' : 'var(--danger)',
                        fontSize: 14,
                        fontWeight: 500
                      }}>
                        {trend > 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}{metric.unit}
                      </span>
                    )}
                  </div>

                  {metric.description && (
                    <p style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 12 }}>
                      {metric.description}
                    </p>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>Current</div>
                      <div style={{ fontSize: 24, fontWeight: 700, color: category.color }}>
                        {metric.unit === '$' && '$'}{metric.currentValue?.toLocaleString()}{metric.unit === '%' && '%'}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>Target</div>
                      <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--gray-400)' }}>
                        {metric.unit === '$' && '$'}{metric.targetValue?.toLocaleString()}{metric.unit === '%' && '%'}
                      </div>
                    </div>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                      <span>Progress</span>
                      <span style={{ 
                        color: progress >= 100 ? 'var(--success)' : progress >= 50 ? 'var(--warning)' : 'var(--danger)'
                      }}>
                        {progress}%
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ 
                          width: `${Math.min(100, progress)}%`,
                          background: progress >= 100 ? 'var(--success)' : progress >= 50 ? 'var(--warning)' : 'var(--danger)'
                        }}
                      ></div>
                    </div>
                  </div>

                  {/* Mini history chart */}
                  {metric.history?.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                      <div style={{ fontSize: 12, color: 'var(--gray-500)', marginBottom: 8 }}>History</div>
                      <div style={{ display: 'flex', gap: 2, alignItems: 'end', height: 40 }}>
                        {metric.history.slice(-10).map((h, i) => {
                          const max = Math.max(...metric.history.map(x => x.value));
                          const height = max > 0 ? (h.value / max) * 40 : 0;
                          return (
                            <div
                              key={i}
                              style={{
                                flex: 1,
                                height: Math.max(4, height),
                                background: category.color,
                                borderRadius: 2,
                                opacity: 0.7 + (i / metric.history.length) * 0.3,
                              }}
                              title={`${h.value} on ${new Date(h.date).toLocaleDateString()}`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-primary btn-sm" onClick={() => handleAddValue(metric)}>
                      + Update Value
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(metric)}>
                      Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteMetric(metric.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">📉</div>
            <h3>No metrics defined</h3>
            <p>Start tracking your product's key metrics</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>Add Metric</button>
          </div>
        )}
      </div>

      {/* AARRR Framework Guide */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">📚 AARRR Pirate Metrics Framework</h3>
            <p className="card-subtitle">A popular framework for tracking product metrics</p>
          </div>
        </div>
        <div className="grid grid-3" style={{ gap: 16 }}>
          {METRIC_CATEGORIES.slice(0, 5).map(cat => (
            <div 
              key={cat.id} 
              style={{ 
                padding: 16, 
                background: `${cat.color}10`, 
                borderRadius: 'var(--radius-md)',
                borderLeft: `4px solid ${cat.color}`
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 24 }}>{cat.icon}</span>
                <strong style={{ color: cat.color }}>{cat.name}</strong>
              </div>
              <p style={{ fontSize: 13, color: 'var(--gray-600)' }}>
                {cat.id === 'acquisition' && 'How do users find you? (Traffic, signups, downloads)'}
                {cat.id === 'activation' && 'Do users have a great first experience? (Onboarding completion, time to value)'}
                {cat.id === 'retention' && 'Do users come back? (DAU/MAU, churn rate, session frequency)'}
                {cat.id === 'revenue' && 'How do you make money? (MRR, ARPU, LTV)'}
                {cat.id === 'referral' && 'Do users tell others? (NPS, viral coefficient, referral rate)'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h3 className="modal-title">{editingMetric ? 'Edit Metric' : 'Add New Metric'}</h3>
              <button className="modal-close" onClick={resetForm}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {/* Quick Templates */}
                {!editingMetric && (
                  <div className="form-group">
                    <label className="form-label">Quick Templates</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {METRIC_TEMPLATES.slice(0, 6).map(template => (
                        <button
                          key={template.name}
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => applyTemplate(template)}
                        >
                          {template.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Metric Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="e.g., Monthly Active Users"
                    required
                  />
                </div>

                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      className="form-select"
                      value={formData.category}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                    >
                      {METRIC_CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Unit</label>
                    <select
                      className="form-select"
                      value={formData.unit}
                      onChange={(e) => handleInputChange('unit', e.target.value)}
                    >
                      <option value="">None</option>
                      <option value="users">Users</option>
                      <option value="%">Percentage (%)</option>
                      <option value="$">Currency ($)</option>
                      <option value="days">Days</option>
                      <option value="minutes">Minutes</option>
                      <option value="score">Score</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-textarea"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="What does this metric measure and why is it important?"
                    rows={2}
                  />
                </div>

                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Current Value</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.currentValue}
                      onChange={(e) => handleInputChange('currentValue', e.target.value)}
                      placeholder="e.g., 1000"
                      step="any"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Target Value</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.targetValue}
                      onChange={(e) => handleInputChange('targetValue', e.target.value)}
                      placeholder="e.g., 5000"
                      step="any"
                    />
                  </div>
                </div>

                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Tracking Frequency</label>
                    <select
                      className="form-select"
                      value={formData.trackingFrequency}
                      onChange={(e) => handleInputChange('trackingFrequency', e.target.value)}
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Owner</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.owner}
                      onChange={(e) => handleInputChange('owner', e.target.value)}
                      placeholder="Who's responsible?"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Data Source</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.dataSource}
                    onChange={(e) => handleInputChange('dataSource', e.target.value)}
                    placeholder="e.g., Google Analytics, Internal Dashboard"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingMetric ? 'Update Metric' : 'Add Metric'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Value Modal */}
      {showAddValueModal && selectedMetric && (
        <div className="modal-overlay" onClick={() => setShowAddValueModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h3 className="modal-title">Update: {selectedMetric.name}</h3>
              <button className="modal-close" onClick={() => setShowAddValueModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Current Value: {selectedMetric.currentValue}</label>
                <input
                  type="number"
                  className="form-input"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="Enter new value"
                  autoFocus
                  step="any"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddValueModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submitNewValue}>Update</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MetricsTracker;

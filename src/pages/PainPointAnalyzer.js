import React, { useState } from 'react';
import { useData } from '../context/DataContext';

const CATEGORIES = [
  { id: 'usability', name: 'Usability', icon: '🖱️', color: '#6366f1' },
  { id: 'performance', name: 'Performance', icon: '⚡', color: '#f59e0b' },
  { id: 'reliability', name: 'Reliability', icon: '🔒', color: '#22c55e' },
  { id: 'functionality', name: 'Missing Functionality', icon: '🧩', color: '#0ea5e9' },
  { id: 'cost', name: 'Cost/Pricing', icon: '💰', color: '#ef4444' },
  { id: 'support', name: 'Support/Service', icon: '🎧', color: '#8b5cf6' },
  { id: 'integration', name: 'Integration', icon: '🔗', color: '#ec4899' },
  { id: 'other', name: 'Other', icon: '📦', color: '#64748b' },
];

const SEVERITIES = [
  { id: 'critical', name: 'Critical', color: '#ef4444', description: 'Blocks users completely' },
  { id: 'high', name: 'High', color: '#f59e0b', description: 'Major inconvenience' },
  { id: 'medium', name: 'Medium', color: '#0ea5e9', description: 'Noticeable issue' },
  { id: 'low', name: 'Low', color: '#22c55e', description: 'Minor annoyance' },
];

function PainPointAnalyzer() {
  const { painPoints, addPainPoint, updatePainPoint, deletePainPoint, personas } = useData();
  const [showModal, setShowModal] = useState(false);
  const [editingPoint, setEditingPoint] = useState(null);
  const [filter, setFilter] = useState({ category: 'all', severity: 'all' });
  const [viewMode, setViewMode] = useState('list'); // list, matrix, kanban

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'usability',
    severity: 'medium',
    frequency: 'sometimes',
    affectedPersonas: [],
    source: '',
    quotes: '',
    possibleSolutions: '',
    status: 'identified',
  });

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handlePersonaToggle = (personaId) => {
    const current = formData.affectedPersonas || [];
    if (current.includes(personaId)) {
      handleInputChange('affectedPersonas', current.filter(id => id !== personaId));
    } else {
      handleInputChange('affectedPersonas', [...current, personaId]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    if (editingPoint) {
      updatePainPoint(editingPoint.id, formData);
    } else {
      addPainPoint(formData);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: 'usability',
      severity: 'medium',
      frequency: 'sometimes',
      affectedPersonas: [],
      source: '',
      quotes: '',
      possibleSolutions: '',
      status: 'identified',
    });
    setShowModal(false);
    setEditingPoint(null);
  };

  const handleEdit = (point) => {
    setEditingPoint(point);
    setFormData({
      title: point.title,
      description: point.description || '',
      category: point.category,
      severity: point.severity,
      frequency: point.frequency || 'sometimes',
      affectedPersonas: point.affectedPersonas || [],
      source: point.source || '',
      quotes: point.quotes || '',
      possibleSolutions: point.possibleSolutions || '',
      status: point.status || 'identified',
    });
    setShowModal(true);
  };

  const filteredPoints = painPoints.filter(point => {
    if (filter.category !== 'all' && point.category !== filter.category) return false;
    if (filter.severity !== 'all' && point.severity !== filter.severity) return false;
    return true;
  });

  // Calculate pain point score
  const calculatePainScore = (point) => {
    const severityWeights = { critical: 4, high: 3, medium: 2, low: 1 };
    const frequencyWeights = { always: 4, often: 3, sometimes: 2, rarely: 1 };
    return (severityWeights[point.severity] || 2) * (frequencyWeights[point.frequency] || 2);
  };

  // Group by category for matrix view
  const groupedByCategory = CATEGORIES.map(cat => ({
    ...cat,
    points: painPoints.filter(p => p.category === cat.id),
  }));

  // Group by status for kanban view
  const statusGroups = [
    { id: 'identified', name: 'Identified', color: 'var(--gray-500)' },
    { id: 'researching', name: 'Researching', color: 'var(--warning)' },
    { id: 'validating', name: 'Validating', color: 'var(--secondary)' },
    { id: 'addressed', name: 'Addressed', color: 'var(--success)' },
  ];

  const getCategoryInfo = (categoryId) => CATEGORIES.find(c => c.id === categoryId) || CATEGORIES[7];
  const getSeverityInfo = (severityId) => SEVERITIES.find(s => s.id === severityId) || SEVERITIES[2];

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>😣 Pain Point Analyzer</h1>
        <p>Capture, categorize, and prioritize user pain points for product improvement</p>
      </div>

      {/* Stats */}
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        {SEVERITIES.map(severity => {
          const count = painPoints.filter(p => p.severity === severity.id).length;
          return (
            <div key={severity.id} className="stat-card">
              <div className="stat-icon" style={{ background: `${severity.color}20`, color: severity.color }}>
                {severity.id === 'critical' ? '🚨' : severity.id === 'high' ? '⚠️' : severity.id === 'medium' ? '📝' : '📌'}
              </div>
              <div className="stat-value" style={{ color: severity.color }}>{count}</div>
              <div className="stat-label">{severity.name} Issues</div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div className="tabs" style={{ marginBottom: 0 }}>
              <button className={`tab ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>📋 List</button>
              <button className={`tab ${viewMode === 'matrix' ? 'active' : ''}`} onClick={() => setViewMode('matrix')}>📊 Matrix</button>
              <button className={`tab ${viewMode === 'kanban' ? 'active' : ''}`} onClick={() => setViewMode('kanban')}>📌 Kanban</button>
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Add Pain Point
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>Category:</span>
            <select 
              className="form-select" 
              value={filter.category} 
              onChange={(e) => setFilter({ ...filter, category: e.target.value })}
              style={{ width: 'auto' }}
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>Severity:</span>
            <select 
              className="form-select" 
              value={filter.severity} 
              onChange={(e) => setFilter({ ...filter, severity: e.target.value })}
              style={{ width: 'auto' }}
            >
              <option value="all">All Severities</option>
              {SEVERITIES.map(sev => (
                <option key={sev.id} value={sev.id}>{sev.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* List View */}
        {viewMode === 'list' && (
          filteredPoints.length > 0 ? (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Pain Point</th>
                    <th>Category</th>
                    <th>Severity</th>
                    <th>Frequency</th>
                    <th>Pain Score</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPoints
                    .sort((a, b) => calculatePainScore(b) - calculatePainScore(a))
                    .map((point) => {
                      const category = getCategoryInfo(point.category);
                      const severity = getSeverityInfo(point.severity);
                      const painScore = calculatePainScore(point);
                      return (
                        <tr key={point.id}>
                          <td>
                            <strong>{point.title}</strong>
                            {point.description && (
                              <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>
                                {point.description.substring(0, 80)}...
                              </p>
                            )}
                          </td>
                          <td>
                            <span className="badge" style={{ background: `${category.color}20`, color: category.color }}>
                              {category.icon} {category.name}
                            </span>
                          </td>
                          <td>
                            <span className={`badge badge-${point.severity === 'critical' ? 'danger' : point.severity === 'high' ? 'warning' : point.severity === 'medium' ? 'primary' : 'success'}`}>
                              {severity.name}
                            </span>
                          </td>
                          <td style={{ textTransform: 'capitalize' }}>{point.frequency}</td>
                          <td>
                            <span className={`score ${painScore >= 12 ? 'score-low' : painScore >= 6 ? 'score-medium' : 'score-high'}`} 
                                  style={{ background: painScore >= 12 ? '#fee2e2' : painScore >= 6 ? '#fef3c7' : '#dcfce7', 
                                          color: painScore >= 12 ? '#991b1b' : painScore >= 6 ? '#92400e' : '#166534' }}>
                              {painScore}
                            </span>
                          </td>
                          <td>
                            <select
                              value={point.status}
                              onChange={(e) => updatePainPoint(point.id, { status: e.target.value })}
                              className="form-select"
                              style={{ width: 'auto', padding: '4px 8px' }}
                            >
                              {statusGroups.map(s => (
                                <option key={s.id} value={s.id}>{s.name}</option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(point)}>Edit</button>
                              <button className="btn btn-danger btn-sm" onClick={() => deletePainPoint(point.id)}>Delete</button>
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
              <div className="empty-state-icon">😣</div>
              <h3>No pain points captured</h3>
              <p>Start documenting user pain points to prioritize improvements</p>
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>Add Pain Point</button>
            </div>
          )
        )}

        {/* Matrix View */}
        {viewMode === 'matrix' && (
          <div className="grid grid-4">
            {groupedByCategory.map(category => (
              <div key={category.id} style={{ 
                background: 'var(--gray-50)', 
                borderRadius: 'var(--radius-md)', 
                padding: 16,
                border: `2px solid ${category.color}20`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <span style={{ fontSize: 20 }}>{category.icon}</span>
                  <strong>{category.name}</strong>
                  <span className="badge badge-gray" style={{ marginLeft: 'auto' }}>{category.points.length}</span>
                </div>
                {category.points.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {category.points.map(point => (
                      <div 
                        key={point.id} 
                        style={{ 
                          background: 'white', 
                          padding: 12, 
                          borderRadius: 'var(--radius-sm)',
                          borderLeft: `3px solid ${getSeverityInfo(point.severity).color}`,
                          cursor: 'pointer'
                        }}
                        onClick={() => handleEdit(point)}
                      >
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{point.title}</div>
                        <div style={{ fontSize: 11, color: 'var(--gray-500)', marginTop: 4 }}>
                          {getSeverityInfo(point.severity).name} • Score: {calculatePainScore(point)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: 13, color: 'var(--gray-400)', textAlign: 'center' }}>No issues</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Kanban View */}
        {viewMode === 'kanban' && (
          <div className="kanban-board">
            {statusGroups.map(status => {
              const statusPoints = painPoints.filter(p => p.status === status.id);
              return (
                <div key={status.id} className="kanban-column">
                  <div className="kanban-column-header">
                    <span className="kanban-column-title">{status.name}</span>
                    <span className="kanban-column-count">{statusPoints.length}</span>
                  </div>
                  {statusPoints.map(point => {
                    const category = getCategoryInfo(point.category);
                    return (
                      <div key={point.id} className="kanban-card" onClick={() => handleEdit(point)}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ fontSize: 16 }}>{category.icon}</span>
                          <span className={`badge badge-${point.severity === 'critical' ? 'danger' : point.severity === 'high' ? 'warning' : point.severity === 'medium' ? 'primary' : 'success'}`} style={{ fontSize: 10 }}>
                            {point.severity}
                          </span>
                        </div>
                        <div style={{ fontWeight: 500, fontSize: 14 }}>{point.title}</div>
                        {point.description && (
                          <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 4 }}>
                            {point.description.substring(0, 60)}...
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 650 }}>
            <div className="modal-header">
              <h3 className="modal-title">{editingPoint ? 'Edit Pain Point' : 'Add Pain Point'}</h3>
              <button className="modal-close" onClick={resetForm}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                <div className="form-group">
                  <label className="form-label">Pain Point Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="e.g., Users can't find the export button"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-textarea"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Describe the pain point in detail..."
                    rows={3}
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
                      {CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Severity</label>
                    <select
                      className="form-select"
                      value={formData.severity}
                      onChange={(e) => handleInputChange('severity', e.target.value)}
                    >
                      {SEVERITIES.map(sev => (
                        <option key={sev.id} value={sev.id}>{sev.name} - {sev.description}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Frequency</label>
                    <select
                      className="form-select"
                      value={formData.frequency}
                      onChange={(e) => handleInputChange('frequency', e.target.value)}
                    >
                      <option value="always">Always (Every time)</option>
                      <option value="often">Often (Frequently)</option>
                      <option value="sometimes">Sometimes (Occasionally)</option>
                      <option value="rarely">Rarely (Edge case)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={formData.status}
                      onChange={(e) => handleInputChange('status', e.target.value)}
                    >
                      {statusGroups.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {personas.length > 0 && (
                  <div className="form-group">
                    <label className="form-label">Affected Personas</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {personas.map(persona => (
                        <button
                          key={persona.id}
                          type="button"
                          className={`btn btn-sm ${(formData.affectedPersonas || []).includes(persona.id) ? 'btn-primary' : 'btn-secondary'}`}
                          onClick={() => handlePersonaToggle(persona.id)}
                        >
                          {persona.avatar} {persona.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Source / How Discovered</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.source}
                    onChange={(e) => handleInputChange('source', e.target.value)}
                    placeholder="e.g., User interview, Support ticket, Analytics"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">User Quotes (if any)</label>
                  <textarea
                    className="form-textarea"
                    value={formData.quotes}
                    onChange={(e) => handleInputChange('quotes', e.target.value)}
                    placeholder="Direct quotes from users about this pain point..."
                    rows={2}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Possible Solutions</label>
                  <textarea
                    className="form-textarea"
                    value={formData.possibleSolutions}
                    onChange={(e) => handleInputChange('possibleSolutions', e.target.value)}
                    placeholder="Ideas for addressing this pain point..."
                    rows={2}
                  />
                </div>

                {/* Pain Score Preview */}
                <div style={{ padding: 16, background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: 'var(--gray-500)', marginBottom: 8 }}>Pain Score</div>
                  <div style={{ fontSize: 32, fontWeight: 700, color: calculatePainScore(formData) >= 12 ? 'var(--danger)' : calculatePainScore(formData) >= 6 ? 'var(--warning)' : 'var(--success)' }}>
                    {calculatePainScore(formData)} / 16
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 8 }}>
                    Higher score = More urgent
                  </p>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingPoint ? 'Update Pain Point' : 'Add Pain Point'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default PainPointAnalyzer;

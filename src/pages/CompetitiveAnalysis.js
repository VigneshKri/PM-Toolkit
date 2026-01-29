import React, { useState } from 'react';
import { useData } from '../context/DataContext';

const COMPARISON_CRITERIA = [
  { id: 'features', name: 'Core Features', icon: '✨' },
  { id: 'pricing', name: 'Pricing', icon: '💰' },
  { id: 'ux', name: 'User Experience', icon: '🎨' },
  { id: 'performance', name: 'Performance', icon: '⚡' },
  { id: 'support', name: 'Customer Support', icon: '🎧' },
  { id: 'integrations', name: 'Integrations', icon: '🔗' },
  { id: 'security', name: 'Security', icon: '🔒' },
  { id: 'scalability', name: 'Scalability', icon: '📈' },
  { id: 'mobile', name: 'Mobile Experience', icon: '📱' },
  { id: 'documentation', name: 'Documentation', icon: '📚' },
];

const DEFAULT_COMPETITOR = {
  name: '',
  website: '',
  description: '',
  strengths: '',
  weaknesses: '',
  pricing: '',
  targetMarket: '',
  ratings: {},
  notes: '',
};

function CompetitiveAnalysis() {
  const { competitors, addCompetitor, updateCompetitor, deleteCompetitor } = useData();
  const [showModal, setShowModal] = useState(false);
  const [editingCompetitor, setEditingCompetitor] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_COMPETITOR);
  const [viewMode, setViewMode] = useState('cards'); // cards, matrix
  const [yourProduct, setYourProduct] = useState({
    name: 'Your Product',
    ratings: {},
  });

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleRatingChange = (criteriaId, rating) => {
    setFormData({
      ...formData,
      ratings: { ...formData.ratings, [criteriaId]: rating },
    });
  };

  const handleYourRatingChange = (criteriaId, rating) => {
    setYourProduct({
      ...yourProduct,
      ratings: { ...yourProduct.ratings, [criteriaId]: rating },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingCompetitor) {
      updateCompetitor(editingCompetitor.id, formData);
    } else {
      addCompetitor(formData);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData(DEFAULT_COMPETITOR);
    setShowModal(false);
    setEditingCompetitor(null);
  };

  const handleEdit = (competitor) => {
    setEditingCompetitor(competitor);
    setFormData(competitor);
    setShowModal(true);
  };

  // Calculate average rating
  const calculateAverage = (ratings) => {
    const values = Object.values(ratings || {}).filter(v => v > 0);
    if (values.length === 0) return 0;
    return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
  };

  // Render star rating
  const renderStars = (rating, interactive = false, onChange = null) => {
    return (
      <div className="matrix-rating">
        {[1, 2, 3, 4, 5].map(star => (
          <span
            key={star}
            className={`matrix-star ${star <= rating ? '' : 'empty'}`}
            style={{ cursor: interactive ? 'pointer' : 'default', fontSize: 16 }}
            onClick={() => interactive && onChange && onChange(star)}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  // Generate analysis report
  const generateReport = () => {
    let report = '# Competitive Analysis Report\n\n';
    report += `Generated: ${new Date().toLocaleDateString()}\n\n`;
    report += `---\n\n`;

    // Summary
    report += '## Summary\n\n';
    report += `Total competitors analyzed: ${competitors.length}\n\n`;

    // Your Product
    report += `## Your Product: ${yourProduct.name}\n\n`;
    report += `Overall Rating: ${calculateAverage(yourProduct.ratings)}/5\n\n`;

    // Competitors
    competitors.forEach(comp => {
      report += `## ${comp.name}\n\n`;
      report += `**Website:** ${comp.website || 'Not specified'}\n`;
      report += `**Target Market:** ${comp.targetMarket || 'Not specified'}\n`;
      report += `**Overall Rating:** ${calculateAverage(comp.ratings)}/5\n\n`;
      report += `**Strengths:**\n${comp.strengths || 'Not specified'}\n\n`;
      report += `**Weaknesses:**\n${comp.weaknesses || 'Not specified'}\n\n`;
      report += `---\n\n`;
    });

    // Comparison Matrix
    report += '## Comparison Matrix\n\n';
    report += '| Criteria | ' + yourProduct.name + ' | ' + competitors.map(c => c.name).join(' | ') + ' |\n';
    report += '|' + '-|'.repeat(competitors.length + 2) + '\n';
    
    COMPARISON_CRITERIA.forEach(criteria => {
      const yourRating = yourProduct.ratings[criteria.id] || '-';
      const compRatings = competitors.map(c => c.ratings?.[criteria.id] || '-').join(' | ');
      report += `| ${criteria.name} | ${yourRating} | ${compRatings} |\n`;
    });

    return report;
  };

  const copyReport = () => {
    const report = generateReport();
    navigator.clipboard.writeText(report);
    alert('Report copied to clipboard!');
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>⚔️ Competitive Analysis</h1>
        <p>Compare your product against competitors and identify market opportunities</p>
      </div>

      {/* Your Product Quick Setup */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #eef2ff, #e0e7ff)' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Your Product</h3>
            <p className="card-subtitle">Rate your own product to compare against competitors</p>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Product Name</label>
          <input
            type="text"
            className="form-input"
            value={yourProduct.name}
            onChange={(e) => setYourProduct({ ...yourProduct, name: e.target.value })}
            placeholder="Your product name"
            style={{ maxWidth: 300 }}
          />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {COMPARISON_CRITERIA.slice(0, 5).map(criteria => (
            <div key={criteria.id} style={{ minWidth: 150 }}>
              <label className="form-label" style={{ fontSize: 12 }}>{criteria.icon} {criteria.name}</label>
              {renderStars(yourProduct.ratings[criteria.id] || 0, true, (rating) => handleYourRatingChange(criteria.id, rating))}
            </div>
          ))}
        </div>
        <p style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 16 }}>
          Average Score: <strong>{calculateAverage(yourProduct.ratings)}/5</strong>
        </p>
      </div>

      {/* Controls */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div className="tabs" style={{ marginBottom: 0 }}>
              <button className={`tab ${viewMode === 'cards' ? 'active' : ''}`} onClick={() => setViewMode('cards')}>📋 Cards</button>
              <button className={`tab ${viewMode === 'matrix' ? 'active' : ''}`} onClick={() => setViewMode('matrix')}>📊 Matrix</button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={copyReport}>📋 Copy Report</button>
            <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
              + Add Competitor
            </button>
          </div>
        </div>

        {/* Cards View */}
        {viewMode === 'cards' && (
          competitors.length > 0 ? (
            <div className="grid grid-3">
              {competitors.map((competitor) => (
                <div key={competitor.id} className="feature-card" onClick={() => handleEdit(competitor)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                    <h3 style={{ margin: 0 }}>{competitor.name}</h3>
                    <span className="score score-medium" style={{ fontSize: 12 }}>
                      {calculateAverage(competitor.ratings)}
                    </span>
                  </div>
                  
                  {competitor.website && (
                    <a 
                      href={competitor.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      style={{ fontSize: 12, color: 'var(--primary)' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {competitor.website}
                    </a>
                  )}
                  
                  <p style={{ marginTop: 12, marginBottom: 12 }}>
                    {typeof competitor.description === 'string' ? competitor.description.substring(0, 100) : 'No description'}...
                  </p>

                  {competitor.strengths && typeof competitor.strengths === 'string' && (
                    <div style={{ marginBottom: 8 }}>
                      <strong style={{ fontSize: 12, color: 'var(--success)' }}>💪 Strengths:</strong>
                      <p style={{ fontSize: 12, margin: '4px 0' }}>{competitor.strengths.substring(0, 80)}...</p>
                    </div>
                  )}

                  {competitor.weaknesses && typeof competitor.weaknesses === 'string' && (
                    <div style={{ marginBottom: 12 }}>
                      <strong style={{ fontSize: 12, color: 'var(--danger)' }}>⚠️ Weaknesses:</strong>
                      <p style={{ fontSize: 12, margin: '4px 0' }}>{competitor.weaknesses.substring(0, 80)}...</p>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button 
                      className="btn btn-secondary btn-sm" 
                      onClick={(e) => { e.stopPropagation(); handleEdit(competitor); }}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-danger btn-sm" 
                      onClick={(e) => { e.stopPropagation(); deleteCompetitor(competitor.id); }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">⚔️</div>
              <h3>No competitors added</h3>
              <p>Start by adding your competitors to analyze the market</p>
              <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>Add Competitor</button>
            </div>
          )
        )}

        {/* Matrix View */}
        {viewMode === 'matrix' && (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Criteria</th>
                  <th className="matrix-cell" style={{ background: '#eef2ff' }}>
                    <strong>{yourProduct.name}</strong>
                  </th>
                  {competitors.map(comp => (
                    <th key={comp.id} className="matrix-cell">{comp.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON_CRITERIA.map(criteria => (
                  <tr key={criteria.id}>
                    <td>
                      <span style={{ marginRight: 8 }}>{criteria.icon}</span>
                      {criteria.name}
                    </td>
                    <td className="matrix-cell" style={{ background: '#f8faff' }}>
                      {renderStars(yourProduct.ratings[criteria.id] || 0, true, (rating) => handleYourRatingChange(criteria.id, rating))}
                    </td>
                    {competitors.map(comp => (
                      <td key={comp.id} className="matrix-cell">
                        {renderStars(comp.ratings?.[criteria.id] || 0)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr style={{ background: 'var(--gray-50)', fontWeight: 'bold' }}>
                  <td>Overall Average</td>
                  <td className="matrix-cell" style={{ background: '#eef2ff' }}>
                    {calculateAverage(yourProduct.ratings)}/5
                  </td>
                  {competitors.map(comp => (
                    <td key={comp.id} className="matrix-cell">
                      {calculateAverage(comp.ratings)}/5
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Insights */}
      {competitors.length > 0 && (
        <div className="grid grid-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">💪 Your Strengths</h3>
            </div>
            <div>
              {COMPARISON_CRITERIA
                .filter(c => {
                  const yourRating = yourProduct.ratings[c.id] || 0;
                  const avgCompetitor = competitors.reduce((sum, comp) => sum + (comp.ratings?.[c.id] || 0), 0) / competitors.length;
                  return yourRating > avgCompetitor;
                })
                .map(c => (
                  <div key={c.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--gray-100)' }}>
                    <span style={{ marginRight: 8 }}>{c.icon}</span>
                    <strong>{c.name}</strong>
                    <span style={{ marginLeft: 8, color: 'var(--success)' }}>
                      ({yourProduct.ratings[c.id] || 0}/5)
                    </span>
                  </div>
                ))}
              {COMPARISON_CRITERIA.filter(c => {
                const yourRating = yourProduct.ratings[c.id] || 0;
                const avgCompetitor = competitors.reduce((sum, comp) => sum + (comp.ratings?.[c.id] || 0), 0) / competitors.length;
                return yourRating > avgCompetitor;
              }).length === 0 && (
                <p style={{ color: 'var(--gray-500)' }}>Rate your product and competitors to see insights</p>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">🎯 Improvement Areas</h3>
            </div>
            <div>
              {COMPARISON_CRITERIA
                .filter(c => {
                  const yourRating = yourProduct.ratings[c.id] || 0;
                  const avgCompetitor = competitors.reduce((sum, comp) => sum + (comp.ratings?.[c.id] || 0), 0) / competitors.length;
                  return yourRating < avgCompetitor;
                })
                .map(c => (
                  <div key={c.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--gray-100)' }}>
                    <span style={{ marginRight: 8 }}>{c.icon}</span>
                    <strong>{c.name}</strong>
                    <span style={{ marginLeft: 8, color: 'var(--danger)' }}>
                      ({yourProduct.ratings[c.id] || 0}/5)
                    </span>
                  </div>
                ))}
              {COMPARISON_CRITERIA.filter(c => {
                const yourRating = yourProduct.ratings[c.id] || 0;
                const avgCompetitor = competitors.reduce((sum, comp) => sum + (comp.ratings?.[c.id] || 0), 0) / competitors.length;
                return yourRating < avgCompetitor;
              }).length === 0 && (
                <p style={{ color: 'var(--gray-500)' }}>Rate your product and competitors to see insights</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 700 }}>
            <div className="modal-header">
              <h3 className="modal-title">{editingCompetitor ? 'Edit Competitor' : 'Add Competitor'}</h3>
              <button className="modal-close" onClick={resetForm}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ maxHeight: '65vh', overflowY: 'auto' }}>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Competitor Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.name || ''}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="e.g., Competitor Inc."
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Website</label>
                    <input
                      type="url"
                      className="form-input"
                      value={formData.website || ''}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                      placeholder="https://competitor.com"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-textarea"
                    value={formData.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Brief description of this competitor..."
                    rows={2}
                  />
                </div>

                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Target Market</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.targetMarket || ''}
                      onChange={(e) => handleInputChange('targetMarket', e.target.value)}
                      placeholder="e.g., SMBs, Enterprise"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pricing</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.pricing || ''}
                      onChange={(e) => handleInputChange('pricing', e.target.value)}
                      placeholder="e.g., $10-50/month"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">💪 Strengths</label>
                  <textarea
                    className="form-textarea"
                    value={formData.strengths || ''}
                    onChange={(e) => handleInputChange('strengths', e.target.value)}
                    placeholder="What are they doing well?"
                    rows={2}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">⚠️ Weaknesses</label>
                  <textarea
                    className="form-textarea"
                    value={formData.weaknesses || ''}
                    onChange={(e) => handleInputChange('weaknesses', e.target.value)}
                    placeholder="Where do they fall short?"
                    rows={2}
                  />
                </div>

                <h4 style={{ marginTop: 20, marginBottom: 16 }}>Ratings</h4>
                <div className="grid grid-2">
                  {COMPARISON_CRITERIA.map(criteria => (
                    <div key={criteria.id} className="form-group">
                      <label className="form-label" style={{ fontSize: 13 }}>
                        {criteria.icon} {criteria.name}
                      </label>
                      {renderStars(formData.ratings?.[criteria.id] || 0, true, (rating) => handleRatingChange(criteria.id, rating))}
                    </div>
                  ))}
                </div>

                <div className="form-group">
                  <label className="form-label">Additional Notes</label>
                  <textarea
                    className="form-textarea"
                    value={formData.notes || ''}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    placeholder="Any other observations..."
                    rows={2}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingCompetitor ? 'Update Competitor' : 'Add Competitor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CompetitiveAnalysis;

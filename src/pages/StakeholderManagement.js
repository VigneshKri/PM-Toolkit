import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useActivity } from '../context/ActivityContext';
import { useToast } from '../components/Toast';
import { v4 as uuidv4 } from 'uuid';

const STAKEHOLDER_TYPES = [
  { value: 'executive', label: 'Executive Sponsor', icon: '👔', color: '#6366f1' },
  { value: 'product', label: 'Product Team', icon: '📦', color: '#0ea5e9' },
  { value: 'engineering', label: 'Engineering', icon: '⚙️', color: '#22c55e' },
  { value: 'design', label: 'Design', icon: '🎨', color: '#f59e0b' },
  { value: 'marketing', label: 'Marketing', icon: '📢', color: '#ec4899' },
  { value: 'sales', label: 'Sales', icon: '💼', color: '#8b5cf6' },
  { value: 'customer', label: 'Customer Success', icon: '🤝', color: '#14b8a6' },
  { value: 'external', label: 'External Partner', icon: '🌐', color: '#64748b' },
];

const INFLUENCE_LEVELS = [
  { value: 'high', label: 'High', color: '#ef4444' },
  { value: 'medium', label: 'Medium', color: '#f59e0b' },
  { value: 'low', label: 'Low', color: '#22c55e' },
];

const INTEREST_LEVELS = [
  { value: 'high', label: 'High Interest', color: '#6366f1' },
  { value: 'medium', label: 'Medium Interest', color: '#0ea5e9' },
  { value: 'low', label: 'Low Interest', color: '#64748b' },
];

const COMMUNICATION_FREQUENCY = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Bi-weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'as-needed', label: 'As Needed' },
];

const DEFAULT_STAKEHOLDER = {
  name: '',
  title: '',
  email: '',
  type: 'product',
  influence: 'medium',
  interest: 'medium',
  communicationFrequency: 'weekly',
  needs: '',
  concerns: '',
  notes: '',
};

function StakeholderManagement() {
  const { stakeholders = [], setStakeholders } = useData();
  const { logActivity } = useActivity();
  const toast = useToast();

  const [showModal, setShowModal] = useState(false);
  const [editingStakeholder, setEditingStakeholder] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_STAKEHOLDER);
  const [viewMode, setViewMode] = useState('grid'); // grid, matrix, list
  const [filterType, setFilterType] = useState('all');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Please enter a stakeholder name');
      return;
    }

    if (editingStakeholder) {
      const updated = stakeholders.map(s => 
        s.id === editingStakeholder.id ? { ...formData, id: editingStakeholder.id, updatedAt: new Date().toISOString() } : s
      );
      setStakeholders(updated);
      logActivity('updated', 'stakeholder', formData.name);
      toast.success('Stakeholder updated!');
    } else {
      const newStakeholder = {
        ...formData,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setStakeholders([...stakeholders, newStakeholder]);
      logActivity('created', 'stakeholder', formData.name);
      toast.success('Stakeholder added!');
    }

    setShowModal(false);
    setEditingStakeholder(null);
    setFormData(DEFAULT_STAKEHOLDER);
  };

  const handleEdit = (stakeholder) => {
    setEditingStakeholder(stakeholder);
    setFormData(stakeholder);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    const stakeholder = stakeholders.find(s => s.id === id);
    setStakeholders(stakeholders.filter(s => s.id !== id));
    logActivity('deleted', 'stakeholder', stakeholder?.name || 'Stakeholder');
    toast.success('Stakeholder removed');
  };

  const filteredStakeholders = filterType === 'all' 
    ? stakeholders 
    : stakeholders.filter(s => s.type === filterType);

  const getTypeInfo = (type) => STAKEHOLDER_TYPES.find(t => t.value === type) || STAKEHOLDER_TYPES[0];
  const getInfluenceInfo = (level) => INFLUENCE_LEVELS.find(l => l.value === level) || INFLUENCE_LEVELS[1];
  const getInterestInfo = (level) => INTEREST_LEVELS.find(l => l.value === level) || INTEREST_LEVELS[1];

  // Power/Interest Matrix quadrants
  const getMatrixQuadrant = (influence, interest) => {
    if (influence === 'high' && interest === 'high') return 'manage-closely';
    if (influence === 'high' && interest !== 'high') return 'keep-satisfied';
    if (influence !== 'high' && interest === 'high') return 'keep-informed';
    return 'monitor';
  };

  const matrixQuadrants = {
    'manage-closely': { label: 'Manage Closely', desc: 'High Power, High Interest', color: '#ef4444', stakeholders: [] },
    'keep-satisfied': { label: 'Keep Satisfied', desc: 'High Power, Low Interest', color: '#f59e0b', stakeholders: [] },
    'keep-informed': { label: 'Keep Informed', desc: 'Low Power, High Interest', color: '#6366f1', stakeholders: [] },
    'monitor': { label: 'Monitor', desc: 'Low Power, Low Interest', color: '#64748b', stakeholders: [] },
  };

  filteredStakeholders.forEach(s => {
    const quadrant = getMatrixQuadrant(s.influence, s.interest);
    matrixQuadrants[quadrant].stakeholders.push(s);
  });

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>👥 Stakeholder Management</h1>
        <p>Map stakeholders, track communication, and manage relationships effectively</p>
      </div>

      {/* Stats */}
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eef2ff' }}>👥</div>
          <div className="stat-value">{stakeholders.length}</div>
          <div className="stat-label">Total Stakeholders</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef2f2' }}>⚠️</div>
          <div className="stat-value">{stakeholders.filter(s => s.influence === 'high').length}</div>
          <div className="stat-label">High Influence</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0fdf4' }}>👔</div>
          <div className="stat-value">{stakeholders.filter(s => s.type === 'executive').length}</div>
          <div className="stat-label">Executives</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>📧</div>
          <div className="stat-value">{stakeholders.filter(s => s.communicationFrequency === 'weekly' || s.communicationFrequency === 'daily').length}</div>
          <div className="stat-label">Frequent Updates</div>
        </div>
      </div>

      {/* Controls */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <h3 className="card-title">Stakeholder Directory</h3>
              <p className="card-subtitle">{filteredStakeholders.length} stakeholders</p>
            </div>
            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              {STAKEHOLDER_TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.icon} {t.label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="btn-group">
              <button 
                className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setViewMode('grid')}
              >
                📋 Grid
              </button>
              <button 
                className={`btn btn-sm ${viewMode === 'matrix' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setViewMode('matrix')}
              >
                📊 Matrix
              </button>
              <button 
                className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setViewMode('list')}
              >
                📝 List
              </button>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
              + Add Stakeholder
            </button>
          </div>
        </div>

        {stakeholders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <h3>No Stakeholders Yet</h3>
            <p>Add stakeholders to map relationships and communication needs</p>
            <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
              Add Stakeholder
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-3">
            {filteredStakeholders.map(stakeholder => {
              const typeInfo = getTypeInfo(stakeholder.type);
              const influenceInfo = getInfluenceInfo(stakeholder.influence);
              const interestInfo = getInterestInfo(stakeholder.interest);
              return (
                <div key={stakeholder.id} className="stakeholder-card">
                  <div className="stakeholder-card-header">
                    <div className="stakeholder-avatar" style={{ background: `${typeInfo.color}20`, color: typeInfo.color }}>
                      {typeInfo.icon}
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(stakeholder)}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(stakeholder.id)}>×</button>
                    </div>
                  </div>
                  <h3 className="stakeholder-name">{stakeholder.name}</h3>
                  <p className="stakeholder-title">{stakeholder.title || typeInfo.label}</p>
                  {stakeholder.email && (
                    <a href={`mailto:${stakeholder.email}`} className="stakeholder-email">📧 {stakeholder.email}</a>
                  )}
                  <div className="stakeholder-badges">
                    <span className="badge" style={{ background: `${influenceInfo.color}20`, color: influenceInfo.color }}>
                      {influenceInfo.label} Influence
                    </span>
                    <span className="badge" style={{ background: `${interestInfo.color}20`, color: interestInfo.color }}>
                      {interestInfo.label}
                    </span>
                  </div>
                  <div className="stakeholder-meta">
                    <span>📅 {COMMUNICATION_FREQUENCY.find(f => f.value === stakeholder.communicationFrequency)?.label || 'As Needed'}</span>
                  </div>
                  {stakeholder.needs && (
                    <div className="stakeholder-needs">
                      <strong>Needs:</strong> {stakeholder.needs.substring(0, 80)}...
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : viewMode === 'matrix' ? (
          <div className="stakeholder-matrix">
            <div className="matrix-label matrix-label-y">← Low Power — High Power →</div>
            <div className="matrix-label matrix-label-x">← Low Interest — High Interest →</div>
            <div className="matrix-grid">
              {Object.entries(matrixQuadrants).map(([key, quadrant]) => (
                <div key={key} className="matrix-quadrant" style={{ borderColor: quadrant.color }}>
                  <div className="matrix-quadrant-header" style={{ background: `${quadrant.color}10`, borderColor: quadrant.color }}>
                    <strong style={{ color: quadrant.color }}>{quadrant.label}</strong>
                    <span>{quadrant.desc}</span>
                  </div>
                  <div className="matrix-quadrant-body">
                    {quadrant.stakeholders.map(s => {
                      const typeInfo = getTypeInfo(s.type);
                      return (
                        <div key={s.id} className="matrix-stakeholder" onClick={() => handleEdit(s)}>
                          <span style={{ marginRight: 6 }}>{typeInfo.icon}</span>
                          {s.name}
                        </div>
                      );
                    })}
                    {quadrant.stakeholders.length === 0 && (
                      <div className="matrix-empty">No stakeholders</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Influence</th>
                  <th>Interest</th>
                  <th>Communication</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStakeholders.map(stakeholder => {
                  const typeInfo = getTypeInfo(stakeholder.type);
                  const influenceInfo = getInfluenceInfo(stakeholder.influence);
                  const interestInfo = getInterestInfo(stakeholder.interest);
                  return (
                    <tr key={stakeholder.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span>{typeInfo.icon}</span>
                          <div>
                            <strong>{stakeholder.name}</strong>
                            {stakeholder.title && <p style={{ fontSize: 12, margin: 0, color: 'var(--text-muted)' }}>{stakeholder.title}</p>}
                          </div>
                        </div>
                      </td>
                      <td>{typeInfo.label}</td>
                      <td>
                        <span className="badge" style={{ background: `${influenceInfo.color}20`, color: influenceInfo.color }}>
                          {influenceInfo.label}
                        </span>
                      </td>
                      <td>
                        <span className="badge" style={{ background: `${interestInfo.color}20`, color: interestInfo.color }}>
                          {interestInfo.label}
                        </span>
                      </td>
                      <td>{COMMUNICATION_FREQUENCY.find(f => f.value === stakeholder.communicationFrequency)?.label}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(stakeholder)}>Edit</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(stakeholder.id)}>×</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* RACI Matrix Reference */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">📋 RACI Matrix Guide</h3>
            <p className="card-subtitle">Define roles and responsibilities clearly</p>
          </div>
        </div>
        <div className="grid grid-4">
          <div className="raci-card" style={{ borderLeft: '4px solid #ef4444' }}>
            <h4>R - Responsible</h4>
            <p>Does the work to complete the task</p>
          </div>
          <div className="raci-card" style={{ borderLeft: '4px solid #6366f1' }}>
            <h4>A - Accountable</h4>
            <p>Ultimately answerable for the task</p>
          </div>
          <div className="raci-card" style={{ borderLeft: '4px solid #f59e0b' }}>
            <h4>C - Consulted</h4>
            <p>Provides input before decisions</p>
          </div>
          <div className="raci-card" style={{ borderLeft: '4px solid #22c55e' }}>
            <h4>I - Informed</h4>
            <p>Kept updated on progress</p>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditingStakeholder(null); setFormData(DEFAULT_STAKEHOLDER); }}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingStakeholder ? 'Edit Stakeholder' : 'Add New Stakeholder'}</h3>
              <button className="modal-close" onClick={() => { setShowModal(false); setEditingStakeholder(null); setFormData(DEFAULT_STAKEHOLDER); }}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="grid grid-2">
                  <div className="form-group">
                    <label>Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., Sarah Chen"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Title/Role</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., VP of Engineering"
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-2">
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="email@company.com"
                      value={formData.email || ''}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Stakeholder Type</label>
                    <select
                      className="form-control"
                      value={formData.type || 'product'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    >
                      {STAKEHOLDER_TYPES.map(t => (
                        <option key={t.value} value={t.value}>{t.icon} {t.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-3">
                  <div className="form-group">
                    <label>Influence Level</label>
                    <select
                      className="form-control"
                      value={formData.influence || 'medium'}
                      onChange={(e) => setFormData({ ...formData, influence: e.target.value })}
                    >
                      {INFLUENCE_LEVELS.map(l => (
                        <option key={l.value} value={l.value}>{l.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Interest Level</label>
                    <select
                      className="form-control"
                      value={formData.interest || 'medium'}
                      onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                    >
                      {INTEREST_LEVELS.map(l => (
                        <option key={l.value} value={l.value}>{l.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Update Frequency</label>
                    <select
                      className="form-control"
                      value={formData.communicationFrequency || 'weekly'}
                      onChange={(e) => setFormData({ ...formData, communicationFrequency: e.target.value })}
                    >
                      {COMMUNICATION_FREQUENCY.map(f => (
                        <option key={f.value} value={f.value}>{f.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>What do they need from you?</label>
                  <textarea
                    className="form-control"
                    placeholder="e.g., Weekly progress updates, milestone notifications, risk alerts..."
                    value={formData.needs || ''}
                    onChange={(e) => setFormData({ ...formData, needs: e.target.value })}
                    rows={2}
                  />
                </div>

                <div className="form-group">
                  <label>Key Concerns</label>
                  <textarea
                    className="form-control"
                    placeholder="e.g., Budget constraints, timeline risks, resource allocation..."
                    value={formData.concerns || ''}
                    onChange={(e) => setFormData({ ...formData, concerns: e.target.value })}
                    rows={2}
                  />
                </div>

                <div className="form-group">
                  <label>Additional Notes</label>
                  <textarea
                    className="form-control"
                    placeholder="Any other relevant information..."
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={2}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(false); setEditingStakeholder(null); setFormData(DEFAULT_STAKEHOLDER); }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingStakeholder ? 'Update Stakeholder' : 'Add Stakeholder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default StakeholderManagement;

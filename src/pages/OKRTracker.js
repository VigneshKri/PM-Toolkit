import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useActivity } from '../context/ActivityContext';
import { useToast } from '../components/Toast';
import { v4 as uuidv4 } from 'uuid';

const QUARTERS = ['Q1 2026', 'Q2 2026', 'Q3 2026', 'Q4 2026'];

const STATUS_OPTIONS = [
  { value: 'on-track', label: 'On Track', color: '#22c55e', icon: '🟢' },
  { value: 'at-risk', label: 'At Risk', color: '#f59e0b', icon: '🟡' },
  { value: 'off-track', label: 'Off Track', color: '#ef4444', icon: '🔴' },
  { value: 'achieved', label: 'Achieved', color: '#6366f1', icon: '🎉' },
];

const DEFAULT_OKR = {
  objective: '',
  quarter: 'Q1 2026',
  owner: '',
  status: 'on-track',
  keyResults: [
    { id: uuidv4(), description: '', currentValue: 0, targetValue: 100, unit: '%' }
  ],
  initiatives: [],
};

function OKRTracker() {
  const { okrs = [], setOkrs } = useData();
  const { logActivity } = useActivity();
  const toast = useToast();
  
  const [showModal, setShowModal] = useState(false);
  const [editingOkr, setEditingOkr] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_OKR);
  const [selectedQuarter, setSelectedQuarter] = useState('Q1 2026');
  const [viewMode, setViewMode] = useState('cards'); // cards, table

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.objective.trim()) {
      toast.error('Please enter an objective');
      return;
    }

    if (editingOkr) {
      const updated = okrs.map(o => o.id === editingOkr.id ? { ...formData, id: editingOkr.id, updatedAt: new Date().toISOString() } : o);
      setOkrs(updated);
      logActivity('updated', 'okr', formData.objective);
      toast.success('OKR updated successfully!');
    } else {
      const newOkr = {
        ...formData,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setOkrs([...okrs, newOkr]);
      logActivity('created', 'okr', formData.objective);
      toast.success('OKR created successfully!');
    }

    setShowModal(false);
    setEditingOkr(null);
    setFormData(DEFAULT_OKR);
  };

  const handleEdit = (okr) => {
    setEditingOkr(okr);
    setFormData(okr);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    const okr = okrs.find(o => o.id === id);
    setOkrs(okrs.filter(o => o.id !== id));
    logActivity('deleted', 'okr', okr?.objective || 'OKR');
    toast.success('OKR deleted');
  };

  const addKeyResult = () => {
    setFormData({
      ...formData,
      keyResults: [...formData.keyResults, { id: uuidv4(), description: '', currentValue: 0, targetValue: 100, unit: '%' }]
    });
  };

  const removeKeyResult = (krId) => {
    setFormData({
      ...formData,
      keyResults: formData.keyResults.filter(kr => kr.id !== krId)
    });
  };

  const updateKeyResult = (krId, field, value) => {
    setFormData({
      ...formData,
      keyResults: formData.keyResults.map(kr => 
        kr.id === krId ? { ...kr, [field]: value } : kr
      )
    });
  };

  const calculateProgress = (okr) => {
    if (!okr.keyResults || okr.keyResults.length === 0) return 0;
    const total = okr.keyResults.reduce((acc, kr) => {
      const progress = kr.targetValue > 0 ? (kr.currentValue / kr.targetValue) * 100 : 0;
      return acc + Math.min(progress, 100);
    }, 0);
    return Math.round(total / okr.keyResults.length);
  };

  const filteredOkrs = okrs.filter(o => o.quarter === selectedQuarter);

  const getStatusInfo = (status) => STATUS_OPTIONS.find(s => s.value === status) || STATUS_OPTIONS[0];

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🎯 OKR Tracker</h1>
        <p>Define and track Objectives and Key Results aligned with company goals</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eef2ff' }}>🎯</div>
          <div className="stat-value">{filteredOkrs.length}</div>
          <div className="stat-label">Active OKRs</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0fdf4' }}>🟢</div>
          <div className="stat-value">{filteredOkrs.filter(o => o.status === 'on-track').length}</div>
          <div className="stat-label">On Track</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fffbeb' }}>🟡</div>
          <div className="stat-value">{filteredOkrs.filter(o => o.status === 'at-risk').length}</div>
          <div className="stat-label">At Risk</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef2f2' }}>🎉</div>
          <div className="stat-value">{filteredOkrs.filter(o => o.status === 'achieved').length}</div>
          <div className="stat-label">Achieved</div>
        </div>
      </div>

      {/* Controls */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div>
              <h3 className="card-title">Objectives & Key Results</h3>
              <p className="card-subtitle">Track progress toward strategic goals</p>
            </div>
            <div className="btn-group">
              {QUARTERS.map(q => (
                <button
                  key={q}
                  className={`btn btn-sm ${selectedQuarter === q ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSelectedQuarter(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="btn-group">
              <button 
                className={`btn btn-sm ${viewMode === 'cards' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setViewMode('cards')}
              >
                📋 Cards
              </button>
              <button 
                className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setViewMode('table')}
              >
                📊 Table
              </button>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
              + New OKR
            </button>
          </div>
        </div>

        {filteredOkrs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎯</div>
            <h3>No OKRs for {selectedQuarter}</h3>
            <p>Create your first Objective and Key Results to start tracking progress</p>
            <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
              Create OKR
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-2">
            {filteredOkrs.map(okr => {
              const progress = calculateProgress(okr);
              const statusInfo = getStatusInfo(okr.status);
              return (
                <div key={okr.id} className="okr-card">
                  <div className="okr-card-header">
                    <div className="okr-status-badge" style={{ background: `${statusInfo.color}20`, color: statusInfo.color }}>
                      {statusInfo.icon} {statusInfo.label}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(okr)}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(okr.id)}>×</button>
                    </div>
                  </div>
                  
                  <h3 className="okr-objective">{okr.objective}</h3>
                  {okr.owner && <p className="okr-owner">👤 Owner: {okr.owner}</p>}
                  
                  <div className="okr-progress-section">
                    <div className="okr-progress-header">
                      <span>Overall Progress</span>
                      <span className="okr-progress-value">{progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ 
                          width: `${progress}%`,
                          background: progress >= 70 ? '#22c55e' : progress >= 40 ? '#f59e0b' : '#ef4444'
                        }}
                      />
                    </div>
                  </div>

                  <div className="okr-key-results">
                    <h4>Key Results</h4>
                    {okr.keyResults?.map((kr, index) => {
                      const krProgress = kr.targetValue > 0 ? Math.min((kr.currentValue / kr.targetValue) * 100, 100) : 0;
                      return (
                        <div key={kr.id} className="okr-kr-item">
                          <div className="okr-kr-header">
                            <span className="okr-kr-label">KR{index + 1}: {kr.description || 'Untitled'}</span>
                            <span className="okr-kr-value">{kr.currentValue}/{kr.targetValue} {kr.unit}</span>
                          </div>
                          <div className="progress-bar" style={{ height: 6 }}>
                            <div className="progress-fill" style={{ width: `${krProgress}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Objective</th>
                  <th>Owner</th>
                  <th>Key Results</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOkrs.map(okr => {
                  const progress = calculateProgress(okr);
                  const statusInfo = getStatusInfo(okr.status);
                  return (
                    <tr key={okr.id}>
                      <td><strong>{okr.objective}</strong></td>
                      <td>{okr.owner || '-'}</td>
                      <td>{okr.keyResults?.length || 0} KRs</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress-bar" style={{ width: 100, height: 8 }}>
                            <div className="progress-fill" style={{ width: `${progress}%` }} />
                          </div>
                          <span>{progress}%</span>
                        </div>
                      </td>
                      <td>
                        <span className="badge" style={{ background: `${statusInfo.color}20`, color: statusInfo.color }}>
                          {statusInfo.icon} {statusInfo.label}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(okr)}>Edit</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(okr.id)}>×</button>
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

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditingOkr(null); setFormData(DEFAULT_OKR); }}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 700 }}>
            <div className="modal-header">
              <h3 className="modal-title">{editingOkr ? 'Edit OKR' : 'Create New OKR'}</h3>
              <button className="modal-close" onClick={() => { setShowModal(false); setEditingOkr(null); setFormData(DEFAULT_OKR); }}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Objective *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., Increase customer satisfaction and retention"
                    value={formData.objective || ''}
                    onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                    required
                  />
                  <p className="form-hint">Write an inspiring, qualitative goal that your team can rally behind</p>
                </div>

                <div className="grid grid-3">
                  <div className="form-group">
                    <label className="form-label">Quarter</label>
                    <select
                      className="form-select"
                      value={formData.quarter || 'Q1 2026'}
                      onChange={(e) => setFormData({ ...formData, quarter: e.target.value })}
                    >
                      {QUARTERS.map(q => <option key={q} value={q}>{q}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Owner</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g., Product Team"
                      value={formData.owner || ''}
                      onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={formData.status || 'on-track'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      {STATUS_OPTIONS.map(s => (
                        <option key={s.value} value={s.value}>{s.icon} {s.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>Key Results</label>
                    <button type="button" className="btn btn-sm btn-secondary" onClick={addKeyResult}>
                      + Add Key Result
                    </button>
                  </div>
                  <p className="form-hint" style={{ marginBottom: 12 }}>Define measurable outcomes that indicate progress toward the objective</p>
                  
                  {formData.keyResults?.map((kr, index) => (
                    <div key={kr.id} style={{ 
                      display: 'flex', 
                      gap: 8, 
                      alignItems: 'center', 
                      marginBottom: 12,
                      padding: 12,
                      background: 'var(--bg-tertiary)',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <span style={{ 
                        fontWeight: 600, 
                        color: 'var(--primary)', 
                        minWidth: 36,
                        fontSize: 12
                      }}>KR{index + 1}</span>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Key result description"
                        value={kr.description || ''}
                        onChange={(e) => updateKeyResult(kr.id, 'description', e.target.value)}
                        style={{ flex: 2 }}
                      />
                      <input
                        type="number"
                        className="form-input"
                        placeholder="Current"
                        value={kr.currentValue || 0}
                        onChange={(e) => updateKeyResult(kr.id, 'currentValue', parseFloat(e.target.value) || 0)}
                        style={{ width: 80 }}
                      />
                      <span style={{ color: 'var(--text-muted)' }}>/</span>
                      <input
                        type="number"
                        className="form-input"
                        placeholder="Target"
                        value={kr.targetValue || 100}
                        onChange={(e) => updateKeyResult(kr.id, 'targetValue', parseFloat(e.target.value) || 0)}
                        style={{ width: 80 }}
                      />
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Unit"
                        value={kr.unit || '%'}
                        onChange={(e) => updateKeyResult(kr.id, 'unit', e.target.value)}
                        style={{ width: 60 }}
                      />
                      {formData.keyResults.length > 1 && (
                        <button 
                          type="button" 
                          className="btn btn-sm btn-danger"
                          onClick={() => removeKeyResult(kr.id)}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(false); setEditingOkr(null); setFormData(DEFAULT_OKR); }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingOkr ? 'Update OKR' : 'Create OKR'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default OKRTracker;

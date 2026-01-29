import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useActivity } from '../context/ActivityContext';
import { useToast } from '../components/Toast';
import { v4 as uuidv4 } from 'uuid';

const TIMELINE_QUARTERS = ['Q1 2026', 'Q2 2026', 'Q3 2026', 'Q4 2026', 'Q1 2027'];

const ROADMAP_STATUS = {
  planned: { label: 'Planned', color: '#6366f1', icon: '📋' },
  'in-progress': { label: 'In Progress', color: '#f59e0b', icon: '🚧' },
  completed: { label: 'Completed', color: '#22c55e', icon: '✅' },
  blocked: { label: 'Blocked', color: '#ef4444', icon: '🚫' },
  deferred: { label: 'Deferred', color: '#64748b', icon: '⏸️' },
};

const INITIATIVE_TYPES = {
  feature: { label: 'New Feature', color: '#6366f1', icon: '✨' },
  improvement: { label: 'Improvement', color: '#0ea5e9', icon: '🔧' },
  infrastructure: { label: 'Infrastructure', color: '#8b5cf6', icon: '⚙️' },
  experiment: { label: 'Experiment', color: '#f59e0b', icon: '🧪' },
  maintenance: { label: 'Maintenance', color: '#64748b', icon: '🔄' },
};

const DEFAULT_INITIATIVE = {
  name: '',
  description: '',
  type: 'feature',
  status: 'planned',
  startQuarter: 'Q1 2026',
  endQuarter: 'Q1 2026',
  owner: '',
  priority: 'medium',
  progress: 0,
  milestones: [],
  linkedOkrs: [],
};

function RoadmapTimeline() {
  const { roadmapItems = [], setRoadmapItems, features = [] } = useData();
  const { logActivity } = useActivity();
  const toast = useToast();

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_INITIATIVE);
  const [viewMode, setViewMode] = useState('timeline'); // timeline, table, swimlane
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Please enter an initiative name');
      return;
    }

    if (editingItem) {
      const updated = roadmapItems.map(item => 
        item.id === editingItem.id ? { ...formData, id: editingItem.id, updatedAt: new Date().toISOString() } : item
      );
      setRoadmapItems(updated);
      logActivity('updated', 'roadmap', formData.name);
      toast.success('Initiative updated!');
    } else {
      const newItem = {
        ...formData,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setRoadmapItems([...roadmapItems, newItem]);
      logActivity('created', 'roadmap', formData.name);
      toast.success('Initiative added to roadmap!');
    }

    setShowModal(false);
    setEditingItem(null);
    setFormData(DEFAULT_INITIATIVE);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData(item);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    const item = roadmapItems.find(i => i.id === id);
    setRoadmapItems(roadmapItems.filter(i => i.id !== id));
    logActivity('deleted', 'roadmap', item?.name || 'Initiative');
    toast.success('Initiative removed from roadmap');
  };

  const updateProgress = (id, progress) => {
    const updated = roadmapItems.map(item => 
      item.id === id ? { ...item, progress: Math.min(100, Math.max(0, progress)) } : item
    );
    setRoadmapItems(updated);
  };

  const filteredItems = useMemo(() => {
    return roadmapItems.filter(item => {
      if (filterStatus !== 'all' && item.status !== filterStatus) return false;
      if (filterType !== 'all' && item.type !== filterType) return false;
      return true;
    });
  }, [roadmapItems, filterStatus, filterType]);

  const getQuarterIndex = (quarter) => TIMELINE_QUARTERS.indexOf(quarter);
  
  const getItemSpan = (item) => {
    const startIdx = getQuarterIndex(item.startQuarter);
    const endIdx = getQuarterIndex(item.endQuarter);
    return {
      start: Math.max(0, startIdx),
      span: Math.max(1, endIdx - startIdx + 1)
    };
  };

  // Group items by type for swimlane view
  const itemsByType = useMemo(() => {
    const grouped = {};
    Object.keys(INITIATIVE_TYPES).forEach(type => {
      grouped[type] = filteredItems.filter(item => item.type === type);
    });
    return grouped;
  }, [filteredItems]);

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🗺️ Product Roadmap</h1>
        <p>Visualize your product strategy with timeline and swimlane views</p>
      </div>

      {/* Stats */}
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eef2ff' }}>🗺️</div>
          <div className="stat-value">{roadmapItems.length}</div>
          <div className="stat-label">Total Initiatives</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>🚧</div>
          <div className="stat-value">{roadmapItems.filter(i => i.status === 'in-progress').length}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0fdf4' }}>✅</div>
          <div className="stat-value">{roadmapItems.filter(i => i.status === 'completed').length}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef2f2' }}>🚫</div>
          <div className="stat-value">{roadmapItems.filter(i => i.status === 'blocked').length}</div>
          <div className="stat-label">Blocked</div>
        </div>
      </div>

      {/* Controls */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <h3 className="card-title">Roadmap View</h3>
              <p className="card-subtitle">{filteredItems.length} initiatives</p>
            </div>
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              {Object.entries(ROADMAP_STATUS).map(([value, info]) => (
                <option key={value} value={value}>{info.icon} {info.label}</option>
              ))}
            </select>
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              {Object.entries(INITIATIVE_TYPES).map(([value, info]) => (
                <option key={value} value={value}>{info.icon} {info.label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="btn-group">
              <button 
                className={`btn btn-sm ${viewMode === 'timeline' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setViewMode('timeline')}
              >
                📅 Timeline
              </button>
              <button 
                className={`btn btn-sm ${viewMode === 'swimlane' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setViewMode('swimlane')}
              >
                🏊 Swimlane
              </button>
              <button 
                className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setViewMode('table')}
              >
                📝 Table
              </button>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
              + Add Initiative
            </button>
          </div>
        </div>

        {roadmapItems.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🗺️</div>
            <h3>No Roadmap Items Yet</h3>
            <p>Add initiatives to build your product roadmap</p>
            <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
              Add Initiative
            </button>
          </div>
        ) : viewMode === 'timeline' ? (
          <div className="roadmap-timeline">
            <div className="timeline-header">
              {TIMELINE_QUARTERS.map(quarter => (
                <div key={quarter} className="timeline-quarter">
                  <span className="quarter-label">{quarter}</span>
                </div>
              ))}
            </div>
            <div className="timeline-body">
              {filteredItems.map(item => {
                const { start, span } = getItemSpan(item);
                const typeInfo = INITIATIVE_TYPES[item.type];
                const statusInfo = ROADMAP_STATUS[item.status];
                return (
                  <div 
                    key={item.id} 
                    className="timeline-item"
                    style={{
                      gridColumn: `${start + 1} / span ${span}`,
                      background: `${typeInfo.color}15`,
                      borderColor: typeInfo.color,
                    }}
                    onClick={() => handleEdit(item)}
                  >
                    <div className="timeline-item-header">
                      <span className="timeline-item-icon">{typeInfo.icon}</span>
                      <span className="timeline-item-status" style={{ color: statusInfo.color }}>
                        {statusInfo.icon}
                      </span>
                    </div>
                    <h4 className="timeline-item-name">{item.name}</h4>
                    <div className="timeline-item-progress">
                      <div className="progress-bar" style={{ height: 4 }}>
                        <div 
                          className="progress-fill" 
                          style={{ width: `${item.progress || 0}%`, background: typeInfo.color }}
                        />
                      </div>
                      <span>{item.progress || 0}%</span>
                    </div>
                    {item.owner && <span className="timeline-item-owner">👤 {item.owner}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        ) : viewMode === 'swimlane' ? (
          <div className="roadmap-swimlane">
            <div className="swimlane-header">
              <div className="swimlane-type-cell">Type</div>
              {TIMELINE_QUARTERS.map(quarter => (
                <div key={quarter} className="swimlane-quarter-cell">{quarter}</div>
              ))}
            </div>
            {Object.entries(INITIATIVE_TYPES).map(([type, typeInfo]) => {
              const items = itemsByType[type] || [];
              return (
                <div key={type} className="swimlane-row">
                  <div className="swimlane-type-cell" style={{ background: `${typeInfo.color}10` }}>
                    <span>{typeInfo.icon}</span>
                    <span>{typeInfo.label}</span>
                    <span className="swimlane-count">{items.length}</span>
                  </div>
                  <div className="swimlane-items">
                    {items.map(item => {
                      const { start, span } = getItemSpan(item);
                      const statusInfo = ROADMAP_STATUS[item.status];
                      return (
                        <div 
                          key={item.id}
                          className="swimlane-item"
                          style={{
                            left: `${(start / TIMELINE_QUARTERS.length) * 100}%`,
                            width: `${(span / TIMELINE_QUARTERS.length) * 100}%`,
                            background: `${typeInfo.color}20`,
                            borderColor: statusInfo.color,
                          }}
                          onClick={() => handleEdit(item)}
                          title={`${item.name} - ${statusInfo.label}`}
                        >
                          <span className="swimlane-item-status">{statusInfo.icon}</span>
                          <span className="swimlane-item-name">{item.name}</span>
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
                  <th>Initiative</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Timeline</th>
                  <th>Progress</th>
                  <th>Owner</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map(item => {
                  const typeInfo = INITIATIVE_TYPES[item.type];
                  const statusInfo = ROADMAP_STATUS[item.status];
                  return (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                        {item.description && (
                          <p style={{ fontSize: 12, margin: 0, color: 'var(--text-muted)' }}>
                            {item.description.substring(0, 50)}...
                          </p>
                        )}
                      </td>
                      <td>
                        <span className="badge" style={{ background: `${typeInfo.color}20`, color: typeInfo.color }}>
                          {typeInfo.icon} {typeInfo.label}
                        </span>
                      </td>
                      <td>
                        <span className="badge" style={{ background: `${statusInfo.color}20`, color: statusInfo.color }}>
                          {statusInfo.icon} {statusInfo.label}
                        </span>
                      </td>
                      <td style={{ fontSize: 13 }}>
                        {item.startQuarter} → {item.endQuarter}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={item.progress || 0}
                            onChange={(e) => updateProgress(item.id, parseInt(e.target.value))}
                            style={{ width: 60 }}
                          />
                          <span style={{ fontSize: 12, minWidth: 35 }}>{item.progress || 0}%</span>
                        </div>
                      </td>
                      <td>{item.owner || '-'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(item)}>Edit</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(item.id)}>×</button>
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

      {/* Now/Next/Later Framework */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <h3 className="card-title">📊 Now / Next / Later Framework</h3>
        </div>
        <div className="grid grid-3">
          <div className="nnl-column" style={{ borderTop: '4px solid #22c55e' }}>
            <h4>🟢 Now (This Quarter)</h4>
            <p className="nnl-desc">Currently in progress or starting immediately</p>
            {roadmapItems.filter(i => i.startQuarter === 'Q1 2026' && i.status !== 'completed').map(item => (
              <div key={item.id} className="nnl-item">
                <span>{INITIATIVE_TYPES[item.type]?.icon}</span>
                <span>{item.name}</span>
              </div>
            ))}
            {roadmapItems.filter(i => i.startQuarter === 'Q1 2026' && i.status !== 'completed').length === 0 && (
              <div className="nnl-empty">No items</div>
            )}
          </div>
          <div className="nnl-column" style={{ borderTop: '4px solid #f59e0b' }}>
            <h4>🟡 Next (Next Quarter)</h4>
            <p className="nnl-desc">Planned for the near future</p>
            {roadmapItems.filter(i => i.startQuarter === 'Q2 2026').map(item => (
              <div key={item.id} className="nnl-item">
                <span>{INITIATIVE_TYPES[item.type]?.icon}</span>
                <span>{item.name}</span>
              </div>
            ))}
            {roadmapItems.filter(i => i.startQuarter === 'Q2 2026').length === 0 && (
              <div className="nnl-empty">No items</div>
            )}
          </div>
          <div className="nnl-column" style={{ borderTop: '4px solid #6366f1' }}>
            <h4>🔵 Later (Future)</h4>
            <p className="nnl-desc">On the horizon, not yet committed</p>
            {roadmapItems.filter(i => ['Q3 2026', 'Q4 2026', 'Q1 2027'].includes(i.startQuarter)).map(item => (
              <div key={item.id} className="nnl-item">
                <span>{INITIATIVE_TYPES[item.type]?.icon}</span>
                <span>{item.name}</span>
              </div>
            ))}
            {roadmapItems.filter(i => ['Q3 2026', 'Q4 2026', 'Q1 2027'].includes(i.startQuarter)).length === 0 && (
              <div className="nnl-empty">No items</div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditingItem(null); setFormData(DEFAULT_INITIATIVE); }}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editingItem ? 'Edit Initiative' : 'Add New Initiative'}</h3>
              <button className="modal-close" onClick={() => { setShowModal(false); setEditingItem(null); setFormData(DEFAULT_INITIATIVE); }}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Initiative Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., AI-Powered Search Feature"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                  <span className="form-hint">A clear, concise name for your roadmap initiative</span>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Brief description of this initiative..."
                    value={formData.description || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                  />
                  <span className="form-hint">Describe the goals and scope of this initiative</span>
                </div>

                <div className="grid grid-3">
                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <select
                      className="form-select"
                      value={formData.type || 'feature'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    >
                      {Object.entries(INITIATIVE_TYPES).map(([value, info]) => (
                        <option key={value} value={value}>{info.icon} {info.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={formData.status || 'planned'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      {Object.entries(ROADMAP_STATUS).map(([value, info]) => (
                        <option key={value} value={value}>{info.icon} {info.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Owner</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Name or team"
                      value={formData.owner || ''}
                      onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-3">
                  <div className="form-group">
                    <label className="form-label">Start Quarter</label>
                    <select
                      className="form-select"
                      value={formData.startQuarter || 'Q1 2026'}
                      onChange={(e) => setFormData({ ...formData, startQuarter: e.target.value })}
                    >
                      {TIMELINE_QUARTERS.map(q => <option key={q} value={q}>{q}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Quarter</label>
                    <select
                      className="form-select"
                      value={formData.endQuarter || 'Q1 2026'}
                      onChange={(e) => setFormData({ ...formData, endQuarter: e.target.value })}
                    >
                      {TIMELINE_QUARTERS.map(q => <option key={q} value={q}>{q}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Progress: {formData.progress || 0}%</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={formData.progress || 0}
                      onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) })}
                      style={{ width: '100%', accentColor: 'var(--primary)' }}
                    />
                  </div>
                </div>

                {/* Link to existing features */}
                {features.length > 0 && (
                  <div className="form-group">
                    <label className="form-label">Or create from existing feature</label>
                    <select
                      className="form-select"
                      onChange={(e) => {
                        const feature = features.find(f => f.id === e.target.value);
                        if (feature) {
                          setFormData({
                            ...formData,
                            name: feature.name,
                            description: feature.description || '',
                          });
                        }
                      }}
                    >
                      <option value="">Select a feature...</option>
                      {features.map(f => (
                        <option key={f.id} value={f.id}>{f.name}</option>
                      ))}
                    </select>
                    <span className="form-hint">Quickly populate from your existing features</span>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(false); setEditingItem(null); setFormData(DEFAULT_INITIATIVE); }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingItem ? 'Update Initiative' : 'Add Initiative'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default RoadmapTimeline;

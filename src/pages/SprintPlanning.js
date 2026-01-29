import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useActivity } from '../context/ActivityContext';
import { useToast } from '../components/Toast';
import { v4 as uuidv4 } from 'uuid';

const SPRINT_STATUS = {
  planned: { label: 'Planned', color: '#6366f1', icon: '📋' },
  active: { label: 'Active', color: '#22c55e', icon: '🏃' },
  completed: { label: 'Completed', color: '#8b5cf6', icon: '✅' },
};

const TASK_STATUS = {
  todo: { label: 'To Do', color: '#6b7280' },
  'in-progress': { label: 'In Progress', color: '#3b82f6' },
  review: { label: 'In Review', color: '#f59e0b' },
  done: { label: 'Done', color: '#22c55e' },
};

const TASK_PRIORITY = {
  high: { label: 'High', color: '#ef4444', icon: '🔴' },
  medium: { label: 'Medium', color: '#f59e0b', icon: '🟡' },
  low: { label: 'Low', color: '#22c55e', icon: '🟢' },
};

const DEFAULT_SPRINT = {
  name: '',
  goal: '',
  startDate: '',
  endDate: '',
  status: 'planned',
  tasks: [],
};

const DEFAULT_TASK = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  storyPoints: 1,
  assignee: '',
  labels: [],
};

function SprintPlanning() {
  const { sprints = [], setSprints, features = [] } = useData();
  const { logActivity } = useActivity();
  const toast = useToast();

  const [showSprintModal, setShowSprintModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingSprint, setEditingSprint] = useState(null);
  const [selectedSprint, setSelectedSprint] = useState(null);
  const [sprintFormData, setSprintFormData] = useState(DEFAULT_SPRINT);
  const [taskFormData, setTaskFormData] = useState(DEFAULT_TASK);
  const [viewMode, setViewMode] = useState('kanban'); // kanban, list

  // Get active sprint or first sprint
  const activeSprint = useMemo(() => {
    if (selectedSprint) return sprints.find(s => s.id === selectedSprint);
    return sprints.find(s => s.status === 'active') || sprints[0];
  }, [sprints, selectedSprint]);

  const handleSprintSubmit = (e) => {
    e.preventDefault();
    if (!sprintFormData.name.trim()) {
      toast.error('Please enter a sprint name');
      return;
    }

    if (editingSprint) {
      const updated = sprints.map(s => s.id === editingSprint.id ? { ...sprintFormData, id: editingSprint.id, tasks: editingSprint.tasks } : s);
      setSprints(updated);
      logActivity('updated', 'sprint', sprintFormData.name);
      toast.success('Sprint updated!');
    } else {
      const newSprint = {
        ...sprintFormData,
        id: uuidv4(),
        tasks: [],
        createdAt: new Date().toISOString(),
      };
      setSprints([...sprints, newSprint]);
      logActivity('created', 'sprint', sprintFormData.name);
      toast.success('Sprint created!');
    }

    setShowSprintModal(false);
    setEditingSprint(null);
    setSprintFormData(DEFAULT_SPRINT);
  };

  const handleTaskSubmit = (e) => {
    e.preventDefault();
    if (!taskFormData.title.trim() || !activeSprint) {
      toast.error('Please enter a task title');
      return;
    }

    const newTask = {
      ...taskFormData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };

    const updatedSprints = sprints.map(s => {
      if (s.id === activeSprint.id) {
        return { ...s, tasks: [...(s.tasks || []), newTask] };
      }
      return s;
    });

    setSprints(updatedSprints);
    logActivity('created', 'task', taskFormData.title);
    toast.success('Task added to sprint!');
    setShowTaskModal(false);
    setTaskFormData(DEFAULT_TASK);
  };

  const updateTaskStatus = (taskId, newStatus) => {
    if (!activeSprint) return;

    const updatedSprints = sprints.map(s => {
      if (s.id === activeSprint.id) {
        return {
          ...s,
          tasks: s.tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
        };
      }
      return s;
    });

    setSprints(updatedSprints);
  };

  const deleteTask = (taskId) => {
    if (!activeSprint) return;

    const updatedSprints = sprints.map(s => {
      if (s.id === activeSprint.id) {
        return { ...s, tasks: s.tasks.filter(t => t.id !== taskId) };
      }
      return s;
    });

    setSprints(updatedSprints);
    toast.success('Task removed');
  };

  const deleteSprint = (sprintId) => {
    setSprints(sprints.filter(s => s.id !== sprintId));
    if (selectedSprint === sprintId) setSelectedSprint(null);
    toast.success('Sprint deleted');
  };

  const calculateSprintStats = (sprint) => {
    if (!sprint?.tasks || sprint.tasks.length === 0) {
      return { total: 0, done: 0, progress: 0, totalPoints: 0, completedPoints: 0, velocity: 0 };
    }
    const done = sprint.tasks.filter(t => t.status === 'done').length;
    const totalPoints = sprint.tasks.reduce((acc, t) => acc + (t.storyPoints || 0), 0);
    const completedPoints = sprint.tasks.filter(t => t.status === 'done').reduce((acc, t) => acc + (t.storyPoints || 0), 0);
    return {
      total: sprint.tasks.length,
      done,
      progress: Math.round((done / sprint.tasks.length) * 100),
      totalPoints,
      completedPoints,
      velocity: completedPoints,
    };
  };

  const getTasksByStatus = (status) => {
    if (!activeSprint?.tasks) return [];
    return activeSprint.tasks.filter(t => t.status === status);
  };

  const sprintStats = activeSprint ? calculateSprintStats(activeSprint) : null;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🏃 Sprint Planning</h1>
        <p>Plan sprints, manage tasks, and track team velocity with Kanban boards</p>
      </div>

      {/* Sprint Stats */}
      {activeSprint && sprintStats && (
        <div className="grid grid-4" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#eef2ff' }}>📊</div>
            <div className="stat-value">{sprintStats.total}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#f0fdf4' }}>✅</div>
            <div className="stat-value">{sprintStats.done}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fef3c7' }}>⚡</div>
            <div className="stat-value">{sprintStats.velocity}</div>
            <div className="stat-label">Velocity (pts)</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#dbeafe' }}>📈</div>
            <div className="stat-value">{sprintStats.progress}%</div>
            <div className="stat-label">Progress</div>
          </div>
        </div>
      )}

      {/* Sprint Selector & Controls */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 200 }}
              value={selectedSprint || activeSprint?.id || ''}
              onChange={(e) => setSelectedSprint(e.target.value)}
            >
              {sprints.length === 0 && <option value="">No sprints yet</option>}
              {sprints.map(s => (
                <option key={s.id} value={s.id}>
                  {SPRINT_STATUS[s.status]?.icon} {s.name} ({SPRINT_STATUS[s.status]?.label})
                </option>
              ))}
            </select>
            {activeSprint && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                  {activeSprint.startDate} → {activeSprint.endDate}
                </span>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="btn-group">
              <button 
                className={`btn btn-sm ${viewMode === 'kanban' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setViewMode('kanban')}
              >
                📋 Kanban
              </button>
              <button 
                className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setViewMode('list')}
              >
                📝 List
              </button>
            </div>
            <button type="button" className="btn btn-secondary" onClick={() => setShowSprintModal(true)}>
              + New Sprint
            </button>
            {activeSprint && (
              <button type="button" className="btn btn-primary" onClick={() => setShowTaskModal(true)}>
                + Add Task
              </button>
            )}
          </div>
        </div>

        {activeSprint?.goal && (
          <div style={{ padding: '12px 24px', background: 'var(--card-bg)', borderBottom: '1px solid var(--border-color)' }}>
            <strong>Sprint Goal:</strong> {activeSprint.goal}
          </div>
        )}
      </div>

      {/* Kanban Board or List */}
      {!activeSprint ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🏃</div>
            <h3>No Sprints Yet</h3>
            <p>Create your first sprint to start planning and tracking work</p>
            <button type="button" className="btn btn-primary" onClick={() => setShowSprintModal(true)}>
              Create Sprint
            </button>
          </div>
        </div>
      ) : viewMode === 'kanban' ? (
        <div className="kanban-board">
          {Object.entries(TASK_STATUS).map(([status, info]) => {
            const tasks = getTasksByStatus(status);
            return (
              <div key={status} className="kanban-column">
                <div className="kanban-column-header">
                  <span className="kanban-column-title" style={{ color: info.color }}>
                    {info.label}
                  </span>
                  <span className="kanban-column-count">{tasks.length}</span>
                </div>
                <div className="kanban-column-body">
                  {tasks.map(task => (
                    <div key={task.id} className="kanban-card">
                      <div className="kanban-card-header">
                        <span className="kanban-card-priority" title={TASK_PRIORITY[task.priority]?.label}>
                          {TASK_PRIORITY[task.priority]?.icon}
                        </span>
                        <span className="kanban-card-points">{task.storyPoints} pts</span>
                      </div>
                      <h4 className="kanban-card-title">{task.title}</h4>
                      {task.description && (
                        <p className="kanban-card-desc">{task.description.substring(0, 60)}...</p>
                      )}
                      {task.assignee && (
                        <div className="kanban-card-assignee">👤 {task.assignee}</div>
                      )}
                      <div className="kanban-card-actions">
                        <select
                          className="form-select"
                          style={{ fontSize: 12, padding: '4px 8px' }}
                          value={task.status}
                          onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                        >
                          {Object.entries(TASK_STATUS).map(([s, i]) => (
                            <option key={s} value={s}>{i.label}</option>
                          ))}
                        </select>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => deleteTask(task.id)}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                  {tasks.length === 0 && (
                    <div className="kanban-empty">No tasks</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Priority</th>
                  <th>Task</th>
                  <th>Status</th>
                  <th>Points</th>
                  <th>Assignee</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeSprint.tasks?.map(task => (
                  <tr key={task.id}>
                    <td>{TASK_PRIORITY[task.priority]?.icon}</td>
                    <td>
                      <strong>{task.title}</strong>
                      {task.description && <p style={{ fontSize: 12, margin: 0, color: 'var(--text-muted)' }}>{task.description.substring(0, 50)}...</p>}
                    </td>
                    <td>
                      <select
                        className="form-select"
                        style={{ fontSize: 12, padding: '4px 8px', width: 'auto' }}
                        value={task.status}
                        onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                      >
                        {Object.entries(TASK_STATUS).map(([s, i]) => (
                          <option key={s} value={s}>{i.label}</option>
                        ))}
                      </select>
                    </td>
                    <td>{task.storyPoints}</td>
                    <td>{task.assignee || '-'}</td>
                    <td>
                      <button className="btn btn-sm btn-danger" onClick={() => deleteTask(task.id)}>×</button>
                    </td>
                  </tr>
                ))}
                {(!activeSprint.tasks || activeSprint.tasks.length === 0) && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 24 }}>
                      No tasks in this sprint. <button className="btn btn-sm btn-primary" onClick={() => setShowTaskModal(true)}>Add Task</button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sprint List */}
      {sprints.length > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <div className="card-header">
            <h3 className="card-title">All Sprints</h3>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Sprint</th>
                  <th>Status</th>
                  <th>Dates</th>
                  <th>Tasks</th>
                  <th>Progress</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sprints.map(sprint => {
                  const stats = calculateSprintStats(sprint);
                  const statusInfo = SPRINT_STATUS[sprint.status];
                  return (
                    <tr key={sprint.id} className={activeSprint?.id === sprint.id ? 'active-row' : ''}>
                      <td>
                        <strong>{sprint.name}</strong>
                        {sprint.goal && <p style={{ fontSize: 12, margin: 0, color: 'var(--text-muted)' }}>{sprint.goal.substring(0, 40)}...</p>}
                      </td>
                      <td>
                        <span className="badge" style={{ background: `${statusInfo.color}20`, color: statusInfo.color }}>
                          {statusInfo.icon} {statusInfo.label}
                        </span>
                      </td>
                      <td style={{ fontSize: 13 }}>{sprint.startDate || 'TBD'} - {sprint.endDate || 'TBD'}</td>
                      <td>{stats.total} tasks</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress-bar" style={{ width: 60, height: 6 }}>
                            <div className="progress-fill" style={{ width: `${stats.progress}%` }} />
                          </div>
                          <span style={{ fontSize: 12 }}>{stats.progress}%</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button 
                            className="btn btn-sm btn-secondary"
                            onClick={() => { setSelectedSprint(sprint.id); }}
                          >
                            View
                          </button>
                          <button 
                            className="btn btn-sm btn-secondary"
                            onClick={() => { setEditingSprint(sprint); setSprintFormData(sprint); setShowSprintModal(true); }}
                          >
                            Edit
                          </button>
                          <button 
                            className="btn btn-sm btn-danger"
                            onClick={() => deleteSprint(sprint.id)}
                          >
                            ×
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sprint Modal */}
      {showSprintModal && (
        <div className="modal-overlay" onClick={() => { setShowSprintModal(false); setEditingSprint(null); setSprintFormData(DEFAULT_SPRINT); }}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h3 className="modal-title">{editingSprint ? 'Edit Sprint' : 'Create New Sprint'}</h3>
              <button className="modal-close" onClick={() => { setShowSprintModal(false); setEditingSprint(null); setSprintFormData(DEFAULT_SPRINT); }}>×</button>
            </div>
            <form onSubmit={handleSprintSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Sprint Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., Sprint 12 - User Onboarding"
                    value={sprintFormData.name || ''}
                    onChange={(e) => setSprintFormData({ ...sprintFormData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Sprint Goal</label>
                  <textarea
                    className="form-textarea"
                    placeholder="What do we want to achieve this sprint?"
                    value={sprintFormData.goal || ''}
                    onChange={(e) => setSprintFormData({ ...sprintFormData, goal: e.target.value })}
                    rows={2}
                  />
                  <p className="form-hint">Describe the main objective for this sprint</p>
                </div>
                <div className="grid grid-3">
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={sprintFormData.startDate || ''}
                      onChange={(e) => setSprintFormData({ ...sprintFormData, startDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={sprintFormData.endDate || ''}
                      onChange={(e) => setSprintFormData({ ...sprintFormData, endDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={sprintFormData.status || 'planned'}
                      onChange={(e) => setSprintFormData({ ...sprintFormData, status: e.target.value })}
                    >
                      {Object.entries(SPRINT_STATUS).map(([value, info]) => (
                        <option key={value} value={value}>{info.icon} {info.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowSprintModal(false); setEditingSprint(null); setSprintFormData(DEFAULT_SPRINT); }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingSprint ? 'Update Sprint' : 'Create Sprint'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Modal */}
      {showTaskModal && (
        <div className="modal-overlay" onClick={() => { setShowTaskModal(false); setTaskFormData(DEFAULT_TASK); }}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h3 className="modal-title">Add Task to {activeSprint?.name}</h3>
              <button className="modal-close" onClick={() => { setShowTaskModal(false); setTaskFormData(DEFAULT_TASK); }}>×</button>
            </div>
            <form onSubmit={handleTaskSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Task Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., Implement user authentication"
                    value={taskFormData.title || ''}
                    onChange={(e) => setTaskFormData({ ...taskFormData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Describe the task..."
                    value={taskFormData.description || ''}
                    onChange={(e) => setTaskFormData({ ...taskFormData, description: e.target.value })}
                    rows={2}
                  />
                </div>
                <div className="grid grid-3">
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select
                      className="form-select"
                      value={taskFormData.priority || 'medium'}
                      onChange={(e) => setTaskFormData({ ...taskFormData, priority: e.target.value })}
                    >
                      {Object.entries(TASK_PRIORITY).map(([value, info]) => (
                        <option key={value} value={value}>{info.icon} {info.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Story Points</label>
                    <select
                      className="form-select"
                      value={taskFormData.storyPoints || 1}
                      onChange={(e) => setTaskFormData({ ...taskFormData, storyPoints: parseInt(e.target.value) })}
                    >
                      {[1, 2, 3, 5, 8, 13, 21].map(p => (
                        <option key={p} value={p}>{p} pts</option>
                      ))}
                    </select>
                    <p className="form-hint">Fibonacci scale for estimation</p>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assignee</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Name"
                      value={taskFormData.assignee || ''}
                      onChange={(e) => setTaskFormData({ ...taskFormData, assignee: e.target.value })}
                    />
                  </div>
                </div>

                {/* Quick add from backlog */}
                {features.length > 0 && (
                  <div className="form-group" style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
                    <label className="form-label">💡 Import from Backlog</label>
                    <select
                      className="form-select"
                      onChange={(e) => {
                        const feature = features.find(f => f.id === e.target.value);
                        if (feature) {
                          setTaskFormData({
                            ...taskFormData,
                            title: feature.name,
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
                    <p className="form-hint">Quickly add tasks from your prioritized backlog</p>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowTaskModal(false); setTaskFormData(DEFAULT_TASK); }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default SprintPlanning;

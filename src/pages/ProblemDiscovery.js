import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useActivity } from '../context/ActivityContext';
import { useToast } from '../components/Toast';

const PROBLEM_TEMPLATES = [
  {
    id: 'jobs-to-be-done',
    name: 'Jobs to be Done',
    icon: '🎯',
    description: 'Focus on what users are trying to accomplish',
    template: {
      situation: 'When [situation/context]...',
      motivation: 'I want to [motivation/job]...',
      outcome: 'So I can [expected outcome]...',
    },
    fields: ['situation', 'motivation', 'outcome'],
  },
  {
    id: 'problem-statement',
    name: 'Problem Statement',
    icon: '📋',
    description: 'Classic problem framing format',
    template: {
      who: 'Who is experiencing this problem?',
      what: 'What is the problem?',
      where: 'Where does this problem occur?',
      when: 'When does this problem happen?',
      why: 'Why is this a problem worth solving?',
    },
    fields: ['who', 'what', 'where', 'when', 'why'],
  },
  {
    id: 'how-might-we',
    name: 'How Might We',
    icon: '🤔',
    description: 'Reframe problems as opportunities',
    template: {
      user: 'Our [user type]...',
      need: 'needs a way to [user need]...',
      insight: 'because [surprising insight]...',
      hmw: 'How might we help them [desired outcome]?',
    },
    fields: ['user', 'need', 'insight', 'hmw'],
  },
  {
    id: '5-whys',
    name: '5 Whys Analysis',
    icon: '❓',
    description: 'Get to the root cause of problems',
    template: {
      problem: 'Initial problem statement',
      why1: 'Why is this happening? (1st level)',
      why2: 'Why is that? (2nd level)',
      why3: 'Why is that? (3rd level)',
      why4: 'Why is that? (4th level)',
      why5: 'Why is that? (5th level - root cause)',
    },
    fields: ['problem', 'why1', 'why2', 'why3', 'why4', 'why5'],
  },
];

function ProblemDiscovery() {
  const { problems, addProblem, updateProblem, deleteProblem } = useData();
  const { logActivity } = useActivity();
  const { success, info } = useToast();
  const [selectedTemplate, setSelectedTemplate] = useState(PROBLEM_TEMPLATES[0]);
  const [formData, setFormData] = useState({});
  const [problemTitle, setProblemTitle] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProblem, setEditingProblem] = useState(null);
  const [filter, setFilter] = useState('all');

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setFormData({});
  };

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!problemTitle.trim()) return;

    const problemData = {
      title: problemTitle,
      templateId: selectedTemplate.id,
      templateName: selectedTemplate.name,
      content: formData,
      status: 'draft',
    };

    if (editingProblem) {
      updateProblem(editingProblem.id, problemData);
      logActivity('Updated', 'problem', editingProblem.id, problemTitle);
      success('Problem updated successfully!');
    } else {
      addProblem(problemData);
      logActivity('Created', 'problem', null, problemTitle);
      success('Problem documented successfully!');
    }

    resetForm();
  };

  const resetForm = () => {
    setProblemTitle('');
    setFormData({});
    setShowModal(false);
    setEditingProblem(null);
  };

  const handleEdit = (problem) => {
    setEditingProblem(problem);
    setProblemTitle(problem.title || '');
    setFormData(problem.content || {});
    const template = PROBLEM_TEMPLATES.find(t => t.id === problem.templateId);
    if (template) setSelectedTemplate(template);
    setShowModal(true);
  };

  const handleDelete = (id, title) => {
    if (window.confirm('Are you sure you want to delete this problem?')) {
      deleteProblem(id);
      logActivity('Deleted', 'problem', id, title);
      info('Problem deleted');
    }
  };

  const handleStatusChange = (id, status) => {
    updateProblem(id, { status });
  };

  const filteredProblems = filter === 'all' 
    ? problems 
    : problems.filter(p => p.status === filter);

  const generateMarkdown = (problem) => {
    const template = PROBLEM_TEMPLATES.find(t => t.id === problem.templateId);
    let md = `# ${problem.title}\n\n`;
    md += `**Template:** ${problem.templateName}\n`;
    md += `**Status:** ${problem.status}\n`;
    md += `**Created:** ${new Date(problem.createdAt).toLocaleDateString()}\n\n`;
    md += `---\n\n`;
    
    if (template) {
      template.fields.forEach(field => {
        const label = field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1');
        md += `## ${label}\n${problem.content[field] || 'Not specified'}\n\n`;
      });
    }
    
    return md;
  };

  const copyToClipboard = (problem) => {
    const md = generateMarkdown(problem);
    navigator.clipboard.writeText(md);
    alert('Copied to clipboard!');
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🔍 Problem Discovery</h1>
        <p>Frame problems clearly using proven templates and methodologies</p>
      </div>

      {/* Template Selection */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Choose a Framework</h3>
            <p className="card-subtitle">Select a problem framing template to get started</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + New Problem
          </button>
        </div>
        <div className="grid grid-4">
          {PROBLEM_TEMPLATES.map((template) => (
            <div
              key={template.id}
              className="feature-card"
              onClick={() => handleTemplateSelect(template)}
              style={{
                border: selectedTemplate.id === template.id ? '2px solid var(--primary)' : undefined,
              }}
            >
              <div className="feature-card-icon" style={{ background: 'var(--gray-100)' }}>
                {template.icon}
              </div>
              <h3>{template.name}</h3>
              <p>{template.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Problems List */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Your Problems</h3>
            <p className="card-subtitle">{problems.length} problems documented</p>
          </div>
          <div className="tabs" style={{ marginBottom: 0 }}>
            <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
            <button className={`tab ${filter === 'draft' ? 'active' : ''}`} onClick={() => setFilter('draft')}>Draft</button>
            <button className={`tab ${filter === 'validated' ? 'active' : ''}`} onClick={() => setFilter('validated')}>Validated</button>
            <button className={`tab ${filter === 'solved' ? 'active' : ''}`} onClick={() => setFilter('solved')}>Solved</button>
          </div>
        </div>

        {filteredProblems.length > 0 ? (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Problem</th>
                  <th>Framework</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProblems.map((problem) => (
                  <tr key={problem.id}>
                    <td>
                      <strong>{problem.title}</strong>
                    </td>
                    <td>
                      <span className="badge badge-gray">{problem.templateName}</span>
                    </td>
                    <td>
                      <select
                        value={problem.status}
                        onChange={(e) => handleStatusChange(problem.id, e.target.value)}
                        className="form-select"
                        style={{ width: 'auto', padding: '4px 8px' }}
                      >
                        <option value="draft">Draft</option>
                        <option value="validated">Validated</option>
                        <option value="solved">Solved</option>
                      </select>
                    </td>
                    <td>{new Date(problem.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(problem)}>Edit</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => copyToClipboard(problem)}>Copy</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(problem.id, problem.title)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3>No problems documented yet</h3>
            <p>Start by selecting a framework and documenting your first problem</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>Document Problem</button>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => resetForm()}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 700 }}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingProblem ? 'Edit Problem' : 'Document New Problem'}
              </h3>
              <button className="modal-close" onClick={resetForm}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Problem Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={problemTitle}
                    onChange={(e) => setProblemTitle(e.target.value)}
                    placeholder="Give this problem a descriptive title"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Framework: {selectedTemplate.name}</label>
                  <p className="form-hint">{selectedTemplate.description}</p>
                </div>

                {selectedTemplate.fields.map((field) => (
                  <div className="form-group" key={field}>
                    <label className="form-label">
                      {field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1')}
                    </label>
                    <textarea
                      className="form-textarea"
                      value={formData[field] || ''}
                      onChange={(e) => handleInputChange(field, e.target.value)}
                      placeholder={selectedTemplate.template[field]}
                      rows={3}
                    />
                  </div>
                ))}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingProblem ? 'Update Problem' : 'Save Problem'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProblemDiscovery;

import React, { useState } from 'react';
import { useData } from '../context/DataContext';

const PRD_SECTIONS = [
  { id: 'overview', name: 'Overview', icon: '📋' },
  { id: 'problem', name: 'Problem Statement', icon: '🎯' },
  { id: 'goals', name: 'Goals & Success Metrics', icon: '📈' },
  { id: 'users', name: 'Target Users', icon: '👥' },
  { id: 'requirements', name: 'Requirements', icon: '✅' },
  { id: 'userStories', name: 'User Stories', icon: '📖' },
  { id: 'scope', name: 'Scope & Constraints', icon: '🔒' },
  { id: 'timeline', name: 'Timeline', icon: '📅' },
  { id: 'risks', name: 'Risks & Dependencies', icon: '⚠️' },
  { id: 'appendix', name: 'Appendix', icon: '📎' },
];

const DEFAULT_PRD = {
  title: '',
  version: '1.0',
  author: '',
  status: 'draft',
  overview: '',
  problem: '',
  goals: '',
  users: '',
  requirements: '',
  userStories: '',
  scope: '',
  timeline: '',
  risks: '',
  appendix: '',
};

function PRDGenerator() {
  const { prds, addPRD, updatePRD, deletePRD, problems, personas, features } = useData();
  const [showModal, setShowModal] = useState(false);
  const [editingPRD, setEditingPRD] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');
  const [formData, setFormData] = useState(DEFAULT_PRD);
  const [previewMode, setPreviewMode] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    if (editingPRD) {
      updatePRD(editingPRD.id, formData);
    } else {
      addPRD(formData);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData(DEFAULT_PRD);
    setShowModal(false);
    setEditingPRD(null);
    setActiveSection('overview');
  };

  const handleEdit = (prd) => {
    setEditingPRD(prd);
    setFormData(prd);
    setShowModal(true);
  };

  // Auto-fill from existing data
  const autoFillFromData = () => {
    let newFormData = { ...formData };
    
    // Auto-fill problem statement
    if (problems.length > 0) {
      const validatedProblems = problems.filter(p => p.status === 'validated');
      if (validatedProblems.length > 0) {
        const problemText = validatedProblems.map(p => {
          let text = `### ${p.title}\n`;
          if (p.content) {
            Object.entries(p.content).forEach(([key, value]) => {
              if (value) {
                text += `**${key.charAt(0).toUpperCase() + key.slice(1)}:** ${value}\n`;
              }
            });
          }
          return text;
        }).join('\n\n');
        newFormData.problem = problemText;
      }
    }

    // Auto-fill target users
    if (personas.length > 0) {
      const personaText = personas.map(p => {
        return `### ${p.avatar} ${p.name}\n**Role:** ${p.role}\n**Goals:** ${p.goals || 'Not specified'}\n**Frustrations:** ${p.frustrations || 'Not specified'}`;
      }).join('\n\n');
      newFormData.users = personaText;
    }

    // Auto-fill requirements from features
    if (features.length > 0) {
      const sortedFeatures = [...features]
        .map(f => ({ ...f, riceScore: ((f.reach * f.impact * f.confidence) / f.effort) }))
        .sort((a, b) => b.riceScore - a.riceScore);
      
      const requirementsText = sortedFeatures.map((f, i) => {
        return `${i + 1}. **${f.name}** (RICE: ${f.riceScore.toFixed(1)})\n   ${f.description || 'No description'}`;
      }).join('\n\n');
      newFormData.requirements = requirementsText;
    }

    setFormData(newFormData);
  };

  // Generate Markdown
  const generateMarkdown = (prd) => {
    let md = `# ${prd.title}\n\n`;
    md += `**Version:** ${prd.version} | **Author:** ${prd.author || 'Not specified'} | **Status:** ${prd.status}\n`;
    md += `**Last Updated:** ${new Date(prd.createdAt || Date.now()).toLocaleDateString()}\n\n`;
    md += `---\n\n`;

    PRD_SECTIONS.forEach(section => {
      if (prd[section.id]) {
        md += `## ${section.icon} ${section.name}\n\n`;
        md += `${prd[section.id]}\n\n`;
      }
    });

    return md;
  };

  const copyToClipboard = (prd) => {
    const md = generateMarkdown(prd);
    navigator.clipboard.writeText(md);
    alert('PRD copied to clipboard as Markdown!');
  };

  const downloadMarkdown = (prd) => {
    const md = generateMarkdown(prd);
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${prd.title.replace(/\s+/g, '_')}_PRD.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Calculate completion percentage
  const calculateCompletion = (prd) => {
    const filledSections = PRD_SECTIONS.filter(s => {
      const value = prd[s.id];
      return typeof value === 'string' && value.trim().length > 0;
    });
    return Math.round((filledSections.length / PRD_SECTIONS.length) * 100);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>📝 PRD Generator</h1>
        <p>Create comprehensive Product Requirement Documents quickly and consistently</p>
      </div>

      {/* PRD List */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Your PRDs</h3>
            <p className="card-subtitle">{prds.length} documents created</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Create PRD
          </button>
        </div>

        {prds.length > 0 ? (
          <div className="grid grid-3">
            {prds.map((prd) => {
              const completion = calculateCompletion(prd);
              return (
                <div key={prd.id} className="feature-card" onClick={() => handleEdit(prd)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                    <span className={`badge badge-${prd.status === 'approved' ? 'success' : prd.status === 'review' ? 'warning' : 'gray'}`}>
                      {prd.status}
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--gray-500)' }}>v{prd.version}</span>
                  </div>
                  <h3>{prd.title}</h3>
                  <p style={{ marginBottom: 16 }}>{prd.overview?.substring(0, 100) || 'No overview'}...</p>
                  
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                      <span>Completion</span>
                      <span>{completion}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${completion}%` }}></div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button 
                      className="btn btn-secondary btn-sm" 
                      onClick={(e) => { e.stopPropagation(); copyToClipboard(prd); }}
                    >
                      Copy
                    </button>
                    <button 
                      className="btn btn-secondary btn-sm" 
                      onClick={(e) => { e.stopPropagation(); downloadMarkdown(prd); }}
                    >
                      Download
                    </button>
                    <button 
                      className="btn btn-danger btn-sm" 
                      onClick={(e) => { e.stopPropagation(); deletePRD(prd.id); }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <h3>No PRDs yet</h3>
            <p>Create your first Product Requirement Document</p>
            <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>Create PRD</button>
          </div>
        )}
      </div>

      {/* Template Guide */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">PRD Template Guide</h3>
            <p className="card-subtitle">What to include in each section</p>
          </div>
        </div>
        <div className="grid grid-2">
          {PRD_SECTIONS.map(section => (
            <div key={section.id} style={{ padding: 16, background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 20 }}>{section.icon}</span>
                <strong>{section.name}</strong>
              </div>
              <p style={{ fontSize: 13, color: 'var(--gray-600)' }}>
                {section.id === 'overview' && 'High-level summary of the feature/product, its purpose, and key value proposition.'}
                {section.id === 'problem' && 'Clear description of the problem being solved and why it matters.'}
                {section.id === 'goals' && 'Specific, measurable objectives and KPIs for success.'}
                {section.id === 'users' && 'Target user personas and their characteristics.'}
                {section.id === 'requirements' && 'Functional and non-functional requirements, prioritized.'}
                {section.id === 'userStories' && 'User stories in "As a [user], I want [goal] so that [benefit]" format.'}
                {section.id === 'scope' && 'What\'s in scope, out of scope, and any constraints.'}
                {section.id === 'timeline' && 'Milestones, phases, and target dates.'}
                {section.id === 'risks' && 'Known risks, dependencies, and mitigation strategies.'}
                {section.id === 'appendix' && 'Supporting documents, mockups, technical specs.'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 900, maxHeight: '95vh' }}>
            <div className="modal-header">
              <h3 className="modal-title">{editingPRD ? 'Edit PRD' : 'Create New PRD'}</h3>
              <div style={{ display: 'flex', gap: 8 }}>
                <button 
                  className={`btn btn-sm ${previewMode ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setPreviewMode(!previewMode)}
                >
                  {previewMode ? '✏️ Edit' : '👁️ Preview'}
                </button>
                <button className="modal-close" onClick={resetForm}>×</button>
              </div>
            </div>

            {previewMode ? (
              <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'system-ui' }}>
                  <h1>{formData.title || 'Untitled PRD'}</h1>
                  <p style={{ color: 'var(--gray-500)' }}>
                    Version {formData.version} | {formData.author || 'No author'} | {formData.status}
                  </p>
                  <hr style={{ margin: '20px 0' }} />
                  
                  {PRD_SECTIONS.map(section => (
                    formData[section.id] && (
                      <div key={section.id} style={{ marginBottom: 24 }}>
                        <h2>{section.icon} {section.name}</h2>
                        <div style={{ whiteSpace: 'pre-wrap' }}>{formData[section.id]}</div>
                      </div>
                    )
                  ))}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="modal-body" style={{ padding: 0, display: 'flex', maxHeight: '70vh' }}>
                  {/* Section Navigation */}
                  <div style={{ 
                    width: 200, 
                    background: 'var(--gray-50)', 
                    borderRight: '1px solid var(--gray-200)',
                    padding: 16,
                    overflowY: 'auto'
                  }}>
                    <div className="form-group" style={{ marginBottom: 16 }}>
                      <label className="form-label" style={{ fontSize: 11 }}>Document Info</label>
                      <button
                        type="button"
                        className={`btn btn-secondary btn-sm ${activeSection === 'info' ? 'btn-primary' : ''}`}
                        style={{ width: '100%', justifyContent: 'flex-start' }}
                        onClick={() => setActiveSection('info')}
                      >
                        📄 Basic Info
                      </button>
                    </div>
                    
                    <label className="form-label" style={{ fontSize: 11 }}>Sections</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {PRD_SECTIONS.map(section => (
                        <button
                          key={section.id}
                          type="button"
                          className={`btn btn-sm ${activeSection === section.id ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ width: '100%', justifyContent: 'flex-start', gap: 8 }}
                          onClick={() => setActiveSection(section.id)}
                        >
                          <span>{section.icon}</span>
                          <span style={{ flex: 1, textAlign: 'left' }}>{section.name}</span>
                          {formData[section.id] && <span style={{ opacity: 0.5 }}>✓</span>}
                        </button>
                      ))}
                    </div>

                    {(problems.length > 0 || personas.length > 0 || features.length > 0) && (
                      <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--gray-200)' }}>
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          style={{ width: '100%' }}
                          onClick={autoFillFromData}
                        >
                          ✨ Auto-fill from Data
                        </button>
                        <p style={{ fontSize: 11, color: 'var(--gray-500)', marginTop: 8 }}>
                          Pull from your problems, personas, and features
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Content Area */}
                  <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
                    {activeSection === 'info' && (
                      <>
                        <h3 style={{ marginBottom: 20 }}>📄 Basic Information</h3>
                        <div className="form-group">
                          <label className="form-label">PRD Title *</label>
                          <input
                            type="text"
                            className="form-input"
                            value={formData.title || ''}
                            onChange={(e) => handleInputChange('title', e.target.value)}
                            placeholder="e.g., User Authentication Feature"
                            required
                          />
                        </div>
                        <div className="grid grid-2">
                          <div className="form-group">
                            <label className="form-label">Version</label>
                            <input
                              type="text"
                              className="form-input"
                              value={formData.version || ''}
                              onChange={(e) => handleInputChange('version', e.target.value)}
                              placeholder="1.0"
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Author</label>
                            <input
                              type="text"
                              className="form-input"
                              value={formData.author || ''}
                              onChange={(e) => handleInputChange('author', e.target.value)}
                              placeholder="Your name"
                            />
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Status</label>
                          <select
                            className="form-select"
                            value={formData.status || 'draft'}
                            onChange={(e) => handleInputChange('status', e.target.value)}
                          >
                            <option value="draft">Draft</option>
                            <option value="review">In Review</option>
                            <option value="approved">Approved</option>
                            <option value="archived">Archived</option>
                          </select>
                        </div>
                      </>
                    )}

                    {PRD_SECTIONS.map(section => (
                      activeSection === section.id && (
                        <div key={section.id}>
                          <h3 style={{ marginBottom: 20 }}>{section.icon} {section.name}</h3>
                          <div className="form-group">
                            <textarea
                              className="form-textarea"
                              value={formData[section.id] || ''}
                              onChange={(e) => handleInputChange(section.id, e.target.value)}
                              placeholder={`Enter ${section.name.toLowerCase()} content here... (Markdown supported)`}
                              rows={15}
                              style={{ fontFamily: 'monospace' }}
                            />
                            <p className="form-hint">
                              Tip: You can use Markdown formatting (headers, lists, bold, etc.)
                            </p>
                          </div>
                        </div>
                      )
                    ))}
                  </div>
                </div>
                <div className="modal-footer">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1 }}>
                    <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>
                      {calculateCompletion(formData)}% complete
                    </span>
                    <div className="progress-bar" style={{ width: 100 }}>
                      <div className="progress-fill" style={{ width: `${calculateCompletion(formData)}%` }}></div>
                    </div>
                  </div>
                  <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
                  <button type="submit" className="btn btn-primary">
                    {editingPRD ? 'Update PRD' : 'Save PRD'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default PRDGenerator;

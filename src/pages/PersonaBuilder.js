import React, { useState } from 'react';
import { useData } from '../context/DataContext';

const PERSONA_TEMPLATES = {
  demographics: ['age', 'location', 'occupation', 'income', 'education'],
  psychographics: ['goals', 'frustrations', 'motivations', 'values'],
  behaviors: ['techSavviness', 'preferredChannels', 'decisionFactors', 'brandRelationship'],
};

const DEFAULT_PERSONA = {
  name: '',
  role: '',
  avatar: '👤',
  tagline: '',
  age: '',
  location: '',
  occupation: '',
  income: '',
  education: '',
  goals: '',
  frustrations: '',
  motivations: '',
  values: '',
  techSavviness: 3,
  preferredChannels: [],
  decisionFactors: '',
  brandRelationship: '',
  quote: '',
  scenario: '',
};

const AVATAR_OPTIONS = ['👤', '👩', '👨', '👩‍💼', '👨‍💼', '👩‍💻', '👨‍💻', '👩‍🔬', '👨‍🔬', '🧑‍🎓', '👩‍🎓', '👨‍🎓', '🧑‍💼', '🧑‍💻'];

const CHANNEL_OPTIONS = ['Email', 'Social Media', 'Mobile App', 'Website', 'Phone', 'In-person', 'Chat', 'Video Call'];

function PersonaBuilder() {
  const { personas, addPersona, updatePersona, deletePersona } = useData();
  const [showModal, setShowModal] = useState(false);
  const [editingPersona, setEditingPersona] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_PERSONA);
  const [selectedPersona, setSelectedPersona] = useState(null);

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleChannelToggle = (channel) => {
    const channels = formData.preferredChannels || [];
    if (channels.includes(channel)) {
      handleInputChange('preferredChannels', channels.filter(c => c !== channel));
    } else {
      handleInputChange('preferredChannels', [...channels, channel]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingPersona) {
      updatePersona(editingPersona.id, formData);
    } else {
      addPersona(formData);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData(DEFAULT_PERSONA);
    setShowModal(false);
    setEditingPersona(null);
  };

  const handleEdit = (persona) => {
    setEditingPersona(persona);
    setFormData(persona);
    setShowModal(true);
  };

  const handleView = (persona) => {
    setSelectedPersona(persona);
  };

  const generateMarkdown = (persona) => {
    let md = `# User Persona: ${persona.name}\n\n`;
    md += `> "${persona.quote || 'No quote specified'}"\n\n`;
    md += `**Role:** ${persona.role}\n`;
    md += `**Tagline:** ${persona.tagline}\n\n`;
    md += `## Demographics\n`;
    md += `- **Age:** ${persona.age}\n`;
    md += `- **Location:** ${persona.location}\n`;
    md += `- **Occupation:** ${persona.occupation}\n`;
    md += `- **Income:** ${persona.income}\n`;
    md += `- **Education:** ${persona.education}\n\n`;
    md += `## Goals & Motivations\n`;
    md += `**Goals:**\n${persona.goals}\n\n`;
    md += `**Motivations:**\n${persona.motivations}\n\n`;
    md += `**Values:**\n${persona.values}\n\n`;
    md += `## Pain Points & Frustrations\n`;
    md += `${persona.frustrations}\n\n`;
    md += `## Behaviors\n`;
    md += `- **Tech Savviness:** ${persona.techSavviness}/5\n`;
    md += `- **Preferred Channels:** ${(persona.preferredChannels || []).join(', ')}\n`;
    md += `- **Decision Factors:** ${persona.decisionFactors}\n\n`;
    md += `## User Scenario\n`;
    md += `${persona.scenario}\n`;
    
    return md;
  };

  const copyToClipboard = (persona) => {
    const md = generateMarkdown(persona);
    navigator.clipboard.writeText(md);
    alert('Copied to clipboard!');
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>👥 User Personas</h1>
        <p>Create detailed user personas to better understand your target audience</p>
      </div>

      {/* Persona Cards Grid */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Your Personas</h3>
            <p className="card-subtitle">{personas.length} personas created</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Create Persona
          </button>
        </div>

        {personas.length > 0 ? (
          <div className="grid grid-3">
            {personas.map((persona) => (
              <div
                key={persona.id}
                className="feature-card"
                onClick={() => handleView(persona)}
                style={{ cursor: 'pointer' }}
              >
                <div className="persona-avatar">{persona.avatar}</div>
                <h3 style={{ textAlign: 'center' }}>{persona.name}</h3>
                <p style={{ textAlign: 'center', marginBottom: 8 }}>{persona.role}</p>
                <p style={{ textAlign: 'center', fontSize: 13, fontStyle: 'italic', color: 'var(--gray-500)' }}>
                  "{persona.tagline || persona.quote || 'No tagline'}"
                </p>
                <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'center' }}>
                  <button 
                    className="btn btn-secondary btn-sm" 
                    onClick={(e) => { e.stopPropagation(); handleEdit(persona); }}
                  >
                    Edit
                  </button>
                  <button 
                    className="btn btn-danger btn-sm" 
                    onClick={(e) => { e.stopPropagation(); deletePersona(persona.id); }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <h3>No personas yet</h3>
            <p>Create your first user persona to better understand your target audience</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>Create Persona</button>
          </div>
        )}
      </div>

      {/* Persona Detail View Modal */}
      {selectedPersona && (
        <div className="modal-overlay" onClick={() => setSelectedPersona(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 800 }}>
            <div className="modal-header">
              <h3 className="modal-title">Persona Details</h3>
              <button className="modal-close" onClick={() => setSelectedPersona(null)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div className="persona-avatar" style={{ fontSize: 48, width: 100, height: 100 }}>
                  {selectedPersona.avatar}
                </div>
                <h2 style={{ marginBottom: 4 }}>{selectedPersona.name}</h2>
                <p style={{ color: 'var(--gray-500)' }}>{selectedPersona.role}</p>
                {selectedPersona.quote && (
                  <blockquote style={{ 
                    margin: '16px auto', 
                    padding: '12px 20px', 
                    background: 'var(--gray-50)', 
                    borderLeft: '4px solid var(--primary)',
                    borderRadius: 'var(--radius-md)',
                    fontStyle: 'italic',
                    maxWidth: 500 
                  }}>
                    "{selectedPersona.quote}"
                  </blockquote>
                )}
              </div>

              <div className="grid grid-2" style={{ gap: 24 }}>
                <div>
                  <h4 style={{ marginBottom: 12, color: 'var(--gray-600)' }}>📋 Demographics</h4>
                  <div style={{ background: 'var(--gray-50)', padding: 16, borderRadius: 'var(--radius-md)' }}>
                    <p><strong>Age:</strong> {selectedPersona.age || 'Not specified'}</p>
                    <p><strong>Location:</strong> {selectedPersona.location || 'Not specified'}</p>
                    <p><strong>Occupation:</strong> {selectedPersona.occupation || 'Not specified'}</p>
                    <p><strong>Income:</strong> {selectedPersona.income || 'Not specified'}</p>
                    <p><strong>Education:</strong> {selectedPersona.education || 'Not specified'}</p>
                  </div>
                </div>

                <div>
                  <h4 style={{ marginBottom: 12, color: 'var(--gray-600)' }}>🎯 Goals</h4>
                  <div style={{ background: '#f0fdf4', padding: 16, borderRadius: 'var(--radius-md)' }}>
                    <p>{selectedPersona.goals || 'Not specified'}</p>
                  </div>
                </div>

                <div>
                  <h4 style={{ marginBottom: 12, color: 'var(--gray-600)' }}>😣 Frustrations</h4>
                  <div style={{ background: '#fef2f2', padding: 16, borderRadius: 'var(--radius-md)' }}>
                    <p>{selectedPersona.frustrations || 'Not specified'}</p>
                  </div>
                </div>

                <div>
                  <h4 style={{ marginBottom: 12, color: 'var(--gray-600)' }}>💡 Motivations</h4>
                  <div style={{ background: '#fffbeb', padding: 16, borderRadius: 'var(--radius-md)' }}>
                    <p>{selectedPersona.motivations || 'Not specified'}</p>
                  </div>
                </div>

                <div>
                  <h4 style={{ marginBottom: 12, color: 'var(--gray-600)' }}>📱 Tech Savviness</h4>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[1, 2, 3, 4, 5].map(level => (
                      <span 
                        key={level} 
                        style={{ 
                          fontSize: 24,
                          opacity: level <= (selectedPersona.techSavviness || 3) ? 1 : 0.3 
                        }}
                      >
                        ⭐
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 style={{ marginBottom: 12, color: 'var(--gray-600)' }}>📣 Preferred Channels</h4>
                  <div className="tags">
                    {(selectedPersona.preferredChannels || []).map(channel => (
                      <span key={channel} className="tag">{channel}</span>
                    ))}
                  </div>
                </div>
              </div>

              {selectedPersona.scenario && (
                <div style={{ marginTop: 24 }}>
                  <h4 style={{ marginBottom: 12, color: 'var(--gray-600)' }}>📖 User Scenario</h4>
                  <div style={{ background: '#eef2ff', padding: 16, borderRadius: 'var(--radius-md)' }}>
                    <p>{selectedPersona.scenario}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => copyToClipboard(selectedPersona)}>
                Copy as Markdown
              </button>
              <button className="btn btn-primary" onClick={() => setSelectedPersona(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 700, maxHeight: '90vh' }}>
            <div className="modal-header">
              <h3 className="modal-title">{editingPersona ? 'Edit Persona' : 'Create New Persona'}</h3>
              <button className="modal-close" onClick={resetForm}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                {/* Avatar Selection */}
                <div className="form-group">
                  <label className="form-label">Avatar</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {AVATAR_OPTIONS.map(avatar => (
                      <button
                        key={avatar}
                        type="button"
                        onClick={() => handleInputChange('avatar', avatar)}
                        style={{
                          width: 48,
                          height: 48,
                          fontSize: 24,
                          border: formData.avatar === avatar ? '2px solid var(--primary)' : '1px solid var(--gray-200)',
                          borderRadius: 'var(--radius-md)',
                          background: formData.avatar === avatar ? 'var(--gray-50)' : 'white',
                          cursor: 'pointer',
                        }}
                      >
                        {avatar}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="e.g., Sarah the Startup Founder"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role / Type</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.role}
                      onChange={(e) => handleInputChange('role', e.target.value)}
                      placeholder="e.g., Early Adopter, Power User"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Tagline</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.tagline}
                    onChange={(e) => handleInputChange('tagline', e.target.value)}
                    placeholder="A short description of this persona"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Quote</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.quote}
                    onChange={(e) => handleInputChange('quote', e.target.value)}
                    placeholder="A characteristic quote from this persona"
                  />
                </div>

                <h4 style={{ marginTop: 24, marginBottom: 16, color: 'var(--gray-600)' }}>Demographics</h4>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Age</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.age}
                      onChange={(e) => handleInputChange('age', e.target.value)}
                      placeholder="e.g., 28-35"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      placeholder="e.g., Urban, San Francisco"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Occupation</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.occupation}
                      onChange={(e) => handleInputChange('occupation', e.target.value)}
                      placeholder="e.g., Software Engineer"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Income Level</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.income}
                      onChange={(e) => handleInputChange('income', e.target.value)}
                      placeholder="e.g., $80k-120k"
                    />
                  </div>
                </div>

                <h4 style={{ marginTop: 24, marginBottom: 16, color: 'var(--gray-600)' }}>Goals & Motivations</h4>
                <div className="form-group">
                  <label className="form-label">Goals</label>
                  <textarea
                    className="form-textarea"
                    value={formData.goals}
                    onChange={(e) => handleInputChange('goals', e.target.value)}
                    placeholder="What does this persona want to achieve?"
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Frustrations / Pain Points</label>
                  <textarea
                    className="form-textarea"
                    value={formData.frustrations}
                    onChange={(e) => handleInputChange('frustrations', e.target.value)}
                    placeholder="What frustrates this persona?"
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Motivations</label>
                  <textarea
                    className="form-textarea"
                    value={formData.motivations}
                    onChange={(e) => handleInputChange('motivations', e.target.value)}
                    placeholder="What motivates this persona?"
                    rows={2}
                  />
                </div>

                <h4 style={{ marginTop: 24, marginBottom: 16, color: 'var(--gray-600)' }}>Behaviors</h4>
                <div className="form-group">
                  <label className="form-label">Tech Savviness: {formData.techSavviness}/5</label>
                  <div className="slider-container">
                    <input
                      type="range"
                      className="slider"
                      min="1"
                      max="5"
                      value={formData.techSavviness}
                      onChange={(e) => handleInputChange('techSavviness', parseInt(e.target.value))}
                    />
                    <span className="slider-value">{formData.techSavviness}/5</span>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Preferred Channels</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {CHANNEL_OPTIONS.map(channel => (
                      <button
                        key={channel}
                        type="button"
                        className={`btn btn-sm ${(formData.preferredChannels || []).includes(channel) ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => handleChannelToggle(channel)}
                      >
                        {channel}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">User Scenario</label>
                  <textarea
                    className="form-textarea"
                    value={formData.scenario}
                    onChange={(e) => handleInputChange('scenario', e.target.value)}
                    placeholder="Describe a typical scenario where this persona would use your product..."
                    rows={3}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingPersona ? 'Update Persona' : 'Create Persona'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default PersonaBuilder;

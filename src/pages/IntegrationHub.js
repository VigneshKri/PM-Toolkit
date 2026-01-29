import React, { useState } from 'react';
import { useToast } from '../components/Toast';
import { v4 as uuidv4 } from 'uuid';

const INTEGRATION_CATEGORIES = {
  communication: { label: 'Communication', icon: '💬', color: '#6366f1' },
  projectManagement: { label: 'Project Management', icon: '📋', color: '#0ea5e9' },
  analytics: { label: 'Analytics', icon: '📊', color: '#22c55e' },
  documentation: { label: 'Documentation', icon: '📄', color: '#f59e0b' },
  design: { label: 'Design', icon: '🎨', color: '#ec4899' },
  development: { label: 'Development', icon: '⚙️', color: '#8b5cf6' },
  crm: { label: 'CRM', icon: '👥', color: '#14b8a6' },
  storage: { label: 'Storage', icon: '☁️', color: '#64748b' },
};

const AVAILABLE_INTEGRATIONS = [
  { id: 'slack', name: 'Slack', category: 'communication', icon: '💬', description: 'Get notifications and share updates in Slack channels', connected: false },
  { id: 'jira', name: 'Jira', category: 'projectManagement', icon: '📋', description: 'Sync features and epics with Jira tickets', connected: true },
  { id: 'github', name: 'GitHub', category: 'development', icon: '🐙', description: 'Link PRs and commits to features', connected: true },
  { id: 'figma', name: 'Figma', category: 'design', icon: '🎨', description: 'Embed designs and link to design files', connected: false },
  { id: 'notion', name: 'Notion', category: 'documentation', icon: '📝', description: 'Sync PRDs and docs with Notion pages', connected: false },
  { id: 'amplitude', name: 'Amplitude', category: 'analytics', icon: '📈', description: 'Import product analytics and metrics', connected: true },
  { id: 'mixpanel', name: 'Mixpanel', category: 'analytics', icon: '📊', description: 'Track feature adoption and user behavior', connected: false },
  { id: 'confluence', name: 'Confluence', category: 'documentation', icon: '📄', description: 'Export PRDs to Confluence spaces', connected: false },
  { id: 'linear', name: 'Linear', category: 'projectManagement', icon: '⚡', description: 'Sync issues and roadmap with Linear', connected: false },
  { id: 'salesforce', name: 'Salesforce', category: 'crm', icon: '☁️', description: 'Import customer feedback and requests', connected: false },
  { id: 'intercom', name: 'Intercom', category: 'crm', icon: '💬', description: 'Connect customer conversations to features', connected: false },
  { id: 'googleDrive', name: 'Google Drive', category: 'storage', icon: '📁', description: 'Store and share documents in Drive', connected: true },
  { id: 'teams', name: 'Microsoft Teams', category: 'communication', icon: '👥', description: 'Share updates in Teams channels', connected: false },
  { id: 'asana', name: 'Asana', category: 'projectManagement', icon: '✅', description: 'Sync tasks and projects with Asana', connected: false },
  { id: 'datadog', name: 'Datadog', category: 'analytics', icon: '🐕', description: 'Import performance metrics', connected: false },
  { id: 'pendo', name: 'Pendo', category: 'analytics', icon: '🎯', description: 'Product analytics and in-app guidance', connected: false },
];

const WEBHOOK_EVENTS = [
  { id: 'feature.created', label: 'Feature Created', description: 'When a new feature is added' },
  { id: 'feature.prioritized', label: 'Feature Prioritized', description: 'When RICE score changes' },
  { id: 'prd.published', label: 'PRD Published', description: 'When a PRD is finalized' },
  { id: 'okr.updated', label: 'OKR Updated', description: 'When OKR progress changes' },
  { id: 'sprint.completed', label: 'Sprint Completed', description: 'When a sprint is marked done' },
  { id: 'roadmap.changed', label: 'Roadmap Changed', description: 'When roadmap items change' },
];

function IntegrationHub() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('integrations'); // integrations, webhooks, api
  const [filterCategory, setFilterCategory] = useState('all');
  const [integrations, setIntegrations] = useState(AVAILABLE_INTEGRATIONS);
  const [webhooks, setWebhooks] = useState([]);
  const [showWebhookModal, setShowWebhookModal] = useState(false);
  const [webhookForm, setWebhookForm] = useState({ url: '', events: [], secret: '' });

  const toggleConnection = (integrationId) => {
    setIntegrations(integrations.map(i => {
      if (i.id === integrationId) {
        const newState = !i.connected;
        toast.success(`${i.name} ${newState ? 'connected' : 'disconnected'}!`);
        return { ...i, connected: newState };
      }
      return i;
    }));
  };

  const addWebhook = (e) => {
    e.preventDefault();
    if (!webhookForm.url.trim()) {
      toast.error('Please enter a webhook URL');
      return;
    }
    const newWebhook = {
      id: uuidv4(),
      ...webhookForm,
      createdAt: new Date().toISOString(),
      lastTriggered: null,
    };
    setWebhooks([...webhooks, newWebhook]);
    setShowWebhookModal(false);
    setWebhookForm({ url: '', events: [], secret: '' });
    toast.success('Webhook added!');
  };

  const deleteWebhook = (id) => {
    setWebhooks(webhooks.filter(w => w.id !== id));
    toast.success('Webhook removed');
  };

  const filteredIntegrations = filterCategory === 'all' 
    ? integrations 
    : integrations.filter(i => i.category === filterCategory);

  const connectedCount = integrations.filter(i => i.connected).length;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🔌 Integration Hub</h1>
        <p>Connect your favorite tools and automate workflows</p>
      </div>

      {/* Stats */}
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eef2ff' }}>🔌</div>
          <div className="stat-value">{integrations.length}</div>
          <div className="stat-label">Available</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0fdf4' }}>✅</div>
          <div className="stat-value">{connectedCount}</div>
          <div className="stat-label">Connected</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>🔗</div>
          <div className="stat-value">{webhooks.length}</div>
          <div className="stat-label">Webhooks</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dbeafe' }}>📡</div>
          <div className="stat-value">REST</div>
          <div className="stat-label">API Access</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Connect Your Tools</h3>
            <p className="card-subtitle">Integrate with your favorite apps and services</p>
          </div>
          <div className="btn-group">
            <button 
              className={`btn btn-sm ${activeTab === 'integrations' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('integrations')}
            >
              🔌 Integrations
            </button>
            <button 
              className={`btn btn-sm ${activeTab === 'webhooks' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('webhooks')}
            >
              🔗 Webhooks
            </button>
            <button 
              className={`btn btn-sm ${activeTab === 'api' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('api')}
            >
              📡 API
            </button>
          </div>
        </div>

        {activeTab === 'integrations' && (
          <>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button 
                className={`btn btn-sm ${filterCategory === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilterCategory('all')}
              >
                All
              </button>
              {Object.entries(INTEGRATION_CATEGORIES).map(([key, info]) => (
                <button 
                  key={key}
                  className={`btn btn-sm ${filterCategory === key ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setFilterCategory(key)}
                >
                  {info.icon} {info.label}
                </button>
              ))}
            </div>
            <div className="grid grid-3" style={{ padding: 24 }}>
              {filteredIntegrations.map(integration => {
                const category = INTEGRATION_CATEGORIES[integration.category];
                return (
                  <div key={integration.id} className={`integration-card ${integration.connected ? 'connected' : ''}`}>
                    <div className="integration-header">
                      <div className="integration-icon" style={{ background: `${category.color}15`, fontSize: 24 }}>
                        {integration.icon}
                      </div>
                      {integration.connected && (
                        <span className="integration-badge">✓ Connected</span>
                      )}
                    </div>
                    <h3 className="integration-name">{integration.name}</h3>
                    <p className="integration-desc">{integration.description}</p>
                    <div className="integration-category">
                      <span style={{ background: `${category.color}15`, color: category.color }}>
                        {category.icon} {category.label}
                      </span>
                    </div>
                    <button 
                      className={`btn ${integration.connected ? 'btn-danger' : 'btn-primary'}`}
                      onClick={() => toggleConnection(integration.id)}
                    >
                      {integration.connected ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'webhooks' && (
          <div style={{ padding: 24 }}>
            <div className="card-header" style={{ padding: 0, border: 'none', marginBottom: 24 }}>
              <div>
                <h3 className="card-title">Outgoing Webhooks</h3>
                <p className="card-subtitle">Send real-time notifications to external services</p>
              </div>
              <button className="btn btn-primary" onClick={() => setShowWebhookModal(true)}>
                + Add Webhook
              </button>
            </div>

            {webhooks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🔗</div>
                <h3>No Webhooks Configured</h3>
                <p>Add webhooks to send events to external services</p>
                <button className="btn btn-primary" onClick={() => setShowWebhookModal(true)}>
                  Add Webhook
                </button>
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Endpoint URL</th>
                      <th>Events</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {webhooks.map(webhook => (
                      <tr key={webhook.id}>
                        <td>
                          <code style={{ fontSize: 12, background: 'var(--bg-tertiary)', padding: '4px 8px', borderRadius: 'var(--radius-sm)' }}>{webhook.url}</code>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            {webhook.events.map(event => (
                              <span key={event} className="badge badge-primary">{event}</span>
                            ))}
                          </div>
                        </td>
                        <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                          {new Date(webhook.createdAt).toLocaleDateString()}
                        </td>
                        <td>
                          <button 
                            className="btn btn-sm btn-danger"
                            onClick={() => deleteWebhook(webhook.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'api' && (
          <div style={{ padding: 24 }}>
            <div style={{ marginBottom: 32 }}>
              <h3 className="card-title" style={{ marginBottom: 8 }}>🔑 API Keys</h3>
              <p className="card-subtitle" style={{ marginBottom: 16 }}>
                Use API keys to authenticate requests to the PM Toolkit API
              </p>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: 16, 
                background: 'var(--bg-tertiary)', 
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)'
              }}>
                <div>
                  <strong style={{ display: 'block', marginBottom: 4, color: 'var(--text-primary)' }}>Production API Key</strong>
                  <code style={{ 
                    fontSize: 13, 
                    background: 'var(--card-bg)', 
                    padding: '6px 12px', 
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'Monaco, Menlo, monospace'
                  }}>pm_live_xxxxxxxxxxxxxxxxxxxx</code>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-sm btn-secondary" onClick={() => {
                    navigator.clipboard.writeText('pm_live_xxxxxxxxxxxxxxxxxxxx');
                    toast.success('API key copied!');
                  }}>
                    📋 Copy
                  </button>
                  <button className="btn btn-sm btn-danger">Regenerate</button>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 32 }}>
              <h3 className="card-title" style={{ marginBottom: 8 }}>📚 API Documentation</h3>
              <p className="card-subtitle" style={{ marginBottom: 16 }}>
                Quick reference for common API endpoints
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { method: 'GET', path: '/api/v1/features', desc: 'List all features' },
                  { method: 'POST', path: '/api/v1/features', desc: 'Create a feature' },
                  { method: 'GET', path: '/api/v1/prds', desc: 'List all PRDs' },
                  { method: 'GET', path: '/api/v1/okrs', desc: 'List all OKRs' },
                  { method: 'GET', path: '/api/v1/metrics', desc: 'Get metrics data' },
                  { method: 'POST', path: '/api/v1/export', desc: 'Export all data' },
                ].map((endpoint, i) => (
                  <div key={i} style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 12,
                    padding: '12px 16px', 
                    background: 'var(--bg-tertiary)', 
                    borderRadius: 'var(--radius-md)'
                  }}>
                    <span style={{ 
                      padding: '4px 8px', 
                      borderRadius: 'var(--radius-sm)', 
                      fontSize: 11, 
                      fontWeight: 700,
                      background: endpoint.method === 'GET' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(14, 165, 233, 0.1)',
                      color: endpoint.method === 'GET' ? 'var(--success)' : 'var(--secondary)'
                    }}>
                      {endpoint.method}
                    </span>
                    <code style={{ 
                      fontSize: 13, 
                      flex: 1,
                      fontFamily: 'Monaco, Menlo, monospace'
                    }}>{endpoint.path}</code>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{endpoint.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="card-title" style={{ marginBottom: 8 }}>🧪 Rate Limits</h3>
              <p className="card-subtitle" style={{ marginBottom: 16 }}>
                Current API usage and limits
              </p>
              <div className="grid grid-3">
                <div style={{ 
                  padding: 20, 
                  background: 'var(--bg-tertiary)', 
                  borderRadius: 'var(--radius-md)',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Requests per minute</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)' }}>100</div>
                </div>
                <div style={{ 
                  padding: 20, 
                  background: 'var(--bg-tertiary)', 
                  borderRadius: 'var(--radius-md)',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Requests per day</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)' }}>10,000</div>
                </div>
                <div style={{ 
                  padding: 20, 
                  background: 'var(--bg-tertiary)', 
                  borderRadius: 'var(--radius-md)',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Current usage</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--success)' }}>0 / 100</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Webhook Modal */}
      {showWebhookModal && (
        <div className="modal-overlay" onClick={() => setShowWebhookModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Webhook</h3>
              <button className="modal-close" onClick={() => setShowWebhookModal(false)}>×</button>
            </div>
            <form onSubmit={addWebhook}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Webhook URL *</label>
                  <input
                    type="url"
                    className="form-input"
                    placeholder="https://your-service.com/webhook"
                    value={webhookForm.url}
                    onChange={(e) => setWebhookForm({ ...webhookForm, url: e.target.value })}
                    required
                  />
                  <span className="form-hint">The URL where webhook payloads will be sent</span>
                </div>
                <div className="form-group">
                  <label className="form-label">Secret (optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Signing secret for verification"
                    value={webhookForm.secret}
                    onChange={(e) => setWebhookForm({ ...webhookForm, secret: e.target.value })}
                  />
                  <span className="form-hint">Used to verify webhook signatures</span>
                </div>
                <div className="form-group">
                  <label className="form-label">Events to trigger</label>
                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: 8,
                    maxHeight: 200,
                    overflowY: 'auto',
                    padding: 12,
                    background: 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-md)'
                  }}>
                    {WEBHOOK_EVENTS.map(event => (
                      <label key={event.id} style={{ 
                        display: 'flex', 
                        alignItems: 'flex-start', 
                        gap: 12,
                        cursor: 'pointer',
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-sm)',
                        background: webhookForm.events.includes(event.id) ? 'var(--card-bg)' : 'transparent',
                        transition: 'background 0.2s'
                      }}>
                        <input
                          type="checkbox"
                          checked={webhookForm.events.includes(event.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setWebhookForm({ ...webhookForm, events: [...webhookForm.events, event.id] });
                            } else {
                              setWebhookForm({ ...webhookForm, events: webhookForm.events.filter(ev => ev !== event.id) });
                            }
                          }}
                          style={{ marginTop: 2 }}
                        />
                        <div>
                          <strong style={{ display: 'block', fontSize: 14, color: 'var(--text-primary)' }}>{event.label}</strong>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{event.description}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowWebhookModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Webhook
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default IntegrationHub;

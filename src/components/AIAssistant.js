import React, { useState, useEffect, useCallback } from 'react';

// AI Model configurations
const AI_MODELS = {
  'gpt-4o': { name: 'GPT-4o', provider: 'OpenAI', icon: '🧠', description: 'Most capable model, best for complex tasks' },
  'gpt-4-turbo': { name: 'GPT-4 Turbo', provider: 'OpenAI', icon: '⚡', description: 'Fast and powerful, great for most tasks' },
  'gpt-3.5-turbo': { name: 'GPT-3.5 Turbo', provider: 'OpenAI', icon: '💨', description: 'Fast and cost-effective' },
  'claude-3-opus': { name: 'Claude 3 Opus', provider: 'Anthropic', icon: '🎭', description: 'Best for nuanced writing and analysis' },
  'claude-3-sonnet': { name: 'Claude 3 Sonnet', provider: 'Anthropic', icon: '📝', description: 'Balanced speed and capability' },
  'gemini-pro': { name: 'Gemini Pro', provider: 'Google', icon: '💎', description: 'Google\'s latest AI model' },
  'custom': { name: 'Custom API', provider: 'Custom', icon: '🔧', description: 'Use your own API endpoint' },
};

// Mock AI responses for different contexts
const AI_SUGGESTIONS = {
  problem: [
    "Consider framing this problem using the 'Jobs to be Done' framework to identify underlying user motivations.",
    "Try adding quantitative metrics to measure the impact of this problem on user retention.",
    "Consider segmenting this problem by user persona to identify which groups are most affected.",
    "Add a hypothesis statement: 'We believe that [solution] will result in [outcome] for [user segment].'",
  ],
  feature: [
    "This feature could benefit from an A/B test plan to validate assumptions before full rollout.",
    "Consider adding acceptance criteria using the Given-When-Then format for clarity.",
    "Evaluate this feature against your OKRs to ensure strategic alignment.",
    "Add technical dependencies and API requirements for engineering handoff.",
  ],
  prd: [
    "Include a competitive analysis section to justify the feature's market positioning.",
    "Add a rollback plan in case the feature doesn't meet success metrics.",
    "Consider adding wireframes or user flow diagrams for visual clarity.",
    "Include localization requirements if targeting international markets.",
  ],
  persona: [
    "Add behavioral data points like 'frequency of app usage' or 'feature adoption rate'.",
    "Include psychographic details: motivations, frustrations, and decision-making patterns.",
    "Map this persona to specific product features they would value most.",
    "Consider adding a 'day in the life' scenario to humanize the persona.",
  ],
  metric: [
    "Ensure this metric has a clear baseline measurement for comparison.",
    "Consider adding leading indicators that predict this metric's movement.",
    "Define the data source and measurement frequency for this KPI.",
    "Add contextual benchmarks from industry standards for comparison.",
  ],
  general: [
    "Use the MECE principle (Mutually Exclusive, Collectively Exhaustive) to structure your analysis.",
    "Consider applying the 80/20 rule to focus on high-impact areas.",
    "Add a RACI matrix to clarify roles and responsibilities.",
    "Include a communication plan for stakeholder alignment.",
  ],
};

const SMART_TEMPLATES = {
  problem: `## Problem Statement

**Context:** [Describe the current situation]

**Problem:** [What specific problem are users facing?]

**Impact:** [Quantify the business/user impact]

**Evidence:** [Data points supporting this problem]

**Hypothesis:** We believe that [solution] will [outcome] for [users], which we will measure by [metric].`,

  userStory: `**As a** [type of user]
**I want** [goal/desire]
**So that** [benefit/value]

### Acceptance Criteria
- [ ] Given [context], when [action], then [outcome]
- [ ] Given [context], when [action], then [outcome]

### Technical Notes
- Dependencies: [list]
- API requirements: [list]`,

  prdSection: `## Feature Overview
Brief description of the feature and its purpose.

## Goals & Success Metrics
| Metric | Current | Target | Timeline |
|--------|---------|--------|----------|
| [KPI]  | [value] | [value]| [date]   |

## User Stories
[Link to user stories]

## Technical Requirements
- Architecture considerations
- API specifications
- Data requirements

## Risks & Mitigations
| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|

## Timeline
- Phase 1: [date] - [deliverable]
- Phase 2: [date] - [deliverable]`,

  okr: `## Objective
[Inspiring, qualitative goal]

### Key Results
1. KR1: [Measurable outcome] - Current: X → Target: Y
2. KR2: [Measurable outcome] - Current: X → Target: Y
3. KR3: [Measurable outcome] - Current: X → Target: Y

### Initiatives
- [ ] Initiative 1 → Contributes to KR1, KR2
- [ ] Initiative 2 → Contributes to KR2, KR3`,

  retrospective: `## Sprint Retrospective

### What went well? 🎉
- [success 1]
- [success 2]

### What could be improved? 🔧
- [improvement 1]
- [improvement 2]

### Action Items 📋
- [ ] [action] - Owner: [name] - Due: [date]`,
};

function AIAssistant({ context = 'general', onInsertTemplate, onApplySuggestion, isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('suggestions');
  const [isThinking, setIsThinking] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [customPrompt, setCustomPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  
  // Model settings state
  const [selectedModel, setSelectedModel] = useState(() => {
    return localStorage.getItem('ai-model') || 'gpt-4o';
  });
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeys, setApiKeys] = useState(() => {
    const saved = localStorage.getItem('ai-api-keys');
    return saved ? JSON.parse(saved) : {
      openai: '',
      anthropic: '',
      google: '',
      custom: ''
    };
  });
  const [customEndpoint, setCustomEndpoint] = useState(() => {
    return localStorage.getItem('ai-custom-endpoint') || '';
  });

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('ai-model', selectedModel);
  }, [selectedModel]);

  useEffect(() => {
    localStorage.setItem('ai-api-keys', JSON.stringify(apiKeys));
  }, [apiKeys]);

  useEffect(() => {
    localStorage.setItem('ai-custom-endpoint', customEndpoint);
  }, [customEndpoint]);

  const generateSuggestions = useCallback(() => {
    setIsThinking(true);
    // Simulate AI thinking delay
    setTimeout(() => {
      const contextSuggestions = AI_SUGGESTIONS[context] || AI_SUGGESTIONS.general;
      // Randomly select 3 suggestions
      const shuffled = [...contextSuggestions].sort(() => 0.5 - Math.random());
      setSuggestions(shuffled.slice(0, 3));
      setIsThinking(false);
    }, 800);
  }, [context]);

  useEffect(() => {
    if (isOpen) {
      generateSuggestions();
      setAiResponse('');
    }
  }, [isOpen, generateSuggestions]);

  const handleCustomPrompt = () => {
    if (!customPrompt.trim()) return;
    setIsThinking(true);
    setTimeout(() => {
      // Mock AI response based on custom prompt
      const mockResponses = [
        `Based on your question about "${customPrompt.substring(0, 50)}...", here's my recommendation:\n\n1. Start by clearly defining your success metrics\n2. Break down the problem into smaller, testable hypotheses\n3. Prioritize based on user impact and effort required\n4. Consider using frameworks like RICE or ICE for objective prioritization`,
        `Great question about "${customPrompt.substring(0, 50)}..."!\n\nI recommend the STAR method:\n• Situation: Define the current state\n• Task: What needs to be accomplished\n• Action: Steps to take\n• Result: Expected outcomes and metrics`,
        `Regarding "${customPrompt.substring(0, 50)}...":\n\nConsider these best practices:\n1. Align with your product vision and OKRs\n2. Validate assumptions with user research\n3. Define clear acceptance criteria\n4. Create a measurement plan before implementation`,
      ];
      setAiResponse(mockResponses[Math.floor(Math.random() * mockResponses.length)]);
      setCustomPrompt('');
      setIsThinking(false);
    }, 1200);
  };

  if (!isOpen) return null;

  const contextLabels = {
    problem: '🔍 Problem Discovery',
    feature: '📊 Feature Prioritization',
    prd: '📝 PRD Generator',
    persona: '👥 Persona Builder',
    metric: '📈 Metrics Tracker',
    general: '🏠 Dashboard',
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 560, maxHeight: '85vh' }}>
        <div className="modal-header" style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))', color: 'white', borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 24 }}>🤖</span>
            <div>
              <h3 className="modal-title" style={{ color: 'white', marginBottom: 2 }}>AI Assistant</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, opacity: 0.85, fontWeight: 500 }}>
                  {AI_MODELS[selectedModel]?.icon} {AI_MODELS[selectedModel]?.name}
                </span>
                <button 
                  type="button"
                  onClick={() => setShowSettings(!showSettings)}
                  style={{ 
                    background: 'rgba(255,255,255,0.2)', 
                    border: 'none', 
                    borderRadius: 4, 
                    padding: '2px 8px', 
                    fontSize: 10, 
                    color: 'white',
                    cursor: 'pointer'
                  }}
                >
                  ⚙️ Settings
                </button>
              </div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose} style={{ color: 'white', opacity: 0.8 }}>×</button>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div style={{ padding: 16, background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)' }}>
            <div style={{ marginBottom: 16 }}>
              <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>Select AI Model</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {Object.entries(AI_MODELS).map(([key, model]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedModel(key)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 12px',
                      border: selectedModel === key ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      background: selectedModel === key ? 'var(--primary-light)' : 'var(--card-bg)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s'
                    }}
                  >
                    <span style={{ fontSize: 20 }}>{model.icon}</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{model.name}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{model.provider}</div>
                    </div>
                    {selectedModel === key && (
                      <span style={{ marginLeft: 'auto', color: 'var(--primary)' }}>✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* API Key Configuration */}
            <div style={{ background: 'var(--card-bg)', padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                🔑 API Keys
                <span className="form-hint" style={{ fontWeight: 400 }}>(stored locally in browser)</span>
              </h4>
              
              {selectedModel !== 'custom' ? (
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    {AI_MODELS[selectedModel]?.provider} API Key
                  </label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder={`Enter your ${AI_MODELS[selectedModel]?.provider} API key`}
                    value={
                      selectedModel.startsWith('gpt') ? apiKeys.openai :
                      selectedModel.startsWith('claude') ? apiKeys.anthropic :
                      selectedModel.startsWith('gemini') ? apiKeys.google : ''
                    }
                    onChange={(e) => {
                      const provider = selectedModel.startsWith('gpt') ? 'openai' :
                                       selectedModel.startsWith('claude') ? 'anthropic' :
                                       selectedModel.startsWith('gemini') ? 'google' : '';
                      if (provider) {
                        setApiKeys({ ...apiKeys, [provider]: e.target.value });
                      }
                    }}
                  />
                  <span className="form-hint">Your API key is stored securely in your browser's local storage</span>
                </div>
              ) : (
                <>
                  <div className="form-group">
                    <label className="form-label">Custom API Endpoint</label>
                    <input
                      type="url"
                      className="form-input"
                      placeholder="https://your-api.com/v1/chat/completions"
                      value={customEndpoint}
                      onChange={(e) => setCustomEndpoint(e.target.value)}
                    />
                    <span className="form-hint">OpenAI-compatible API endpoint</span>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">API Key</label>
                    <input
                      type="password"
                      className="form-input"
                      placeholder="Enter your custom API key"
                      value={apiKeys.custom}
                      onChange={(e) => setApiKeys({ ...apiKeys, custom: e.target.value })}
                    />
                  </div>
                </>
              )}
            </div>

            <button 
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowSettings(false)}
              style={{ marginTop: 12, width: '100%' }}
            >
              ✓ Save Settings
            </button>
          </div>
        )}

        {/* Context Badge */}
        <div style={{ padding: '12px 24px', background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Current Context:</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)', background: 'var(--bg-secondary)', padding: '4px 10px', borderRadius: 12 }}>
            {contextLabels[context] || contextLabels.general}
          </span>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)' }}>
          {[
            { key: 'suggestions', label: '✨ Suggestions' },
            { key: 'templates', label: '📄 Templates' },
            { key: 'ask', label: '💬 Ask AI' },
          ].map(tab => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              style={{
                flex: 1,
                padding: '14px 16px',
                border: 'none',
                background: activeTab === tab.key ? 'var(--card-bg)' : 'var(--bg-tertiary)',
                color: activeTab === tab.key ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: activeTab === tab.key ? 600 : 500,
                fontSize: 13,
                cursor: 'pointer',
                borderBottom: activeTab === tab.key ? '2px solid var(--primary)' : '2px solid transparent',
                transition: 'all 0.2s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="modal-body" style={{ maxHeight: '50vh', overflowY: 'auto' }}>
          {/* Suggestions Tab */}
          {activeTab === 'suggestions' && (
            <div>
              {isThinking ? (
                <div style={{ textAlign: 'center', padding: 40 }}>
                  <div style={{ fontSize: 32, marginBottom: 12 }}>🤔</div>
                  <p style={{ color: 'var(--text-muted)' }}>Analyzing your content...</p>
                </div>
              ) : (
                <>
                  {suggestions.map((suggestion, index) => (
                    <div 
                      key={index} 
                      style={{ 
                        padding: 16, 
                        background: 'var(--bg-tertiary)', 
                        borderRadius: 'var(--radius-md)', 
                        marginBottom: 12,
                        borderLeft: '3px solid var(--primary)',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                      onClick={() => onApplySuggestion && onApplySuggestion(suggestion)}
                    >
                      <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.6, margin: 0 }}>{suggestion}</p>
                      {onApplySuggestion && (
                        <button className="btn btn-sm btn-secondary" style={{ marginTop: 12 }}>
                          Apply Suggestion
                        </button>
                      )}
                    </div>
                  ))}
                  <button 
                    type="button"
                    className="btn btn-secondary" 
                    onClick={generateSuggestions}
                    style={{ width: '100%', marginTop: 8 }}
                  >
                    🔄 Generate More Suggestions
                  </button>
                </>
              )}
            </div>
          )}

          {/* Templates Tab */}
          {activeTab === 'templates' && (
            <div>
              <p className="form-hint" style={{ marginBottom: 16 }}>Quick-start templates for common PM documents</p>
              <div className="grid grid-2" style={{ gap: 12 }}>
                {Object.entries(SMART_TEMPLATES).map(([key, template]) => (
                  <div 
                    key={key} 
                    style={{ 
                      padding: 16, 
                      background: 'var(--bg-tertiary)', 
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onClick={() => onInsertTemplate && onInsertTemplate(template)}
                  >
                    <div style={{ fontSize: 24, marginBottom: 8 }}>
                      {key === 'problem' && '🔍'}
                      {key === 'userStory' && '📖'}
                      {key === 'prdSection' && '📝'}
                      {key === 'okr' && '🎯'}
                      {key === 'retrospective' && '🔄'}
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)', marginBottom: 4 }}>
                      {key === 'problem' && 'Problem Statement'}
                      {key === 'userStory' && 'User Story'}
                      {key === 'prdSection' && 'PRD Section'}
                      {key === 'okr' && 'OKR Template'}
                      {key === 'retrospective' && 'Retrospective'}
                    </div>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
                      {key === 'problem' && 'Structured problem framing'}
                      {key === 'userStory' && 'As a user, I want...'}
                      {key === 'prdSection' && 'Feature requirements doc'}
                      {key === 'okr' && 'Objectives & Key Results'}
                      {key === 'retrospective' && 'Sprint review template'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Ask AI Tab */}
          {activeTab === 'ask' && (
            <div>
              <div className="form-group">
                <label className="form-label">Ask anything about product management</label>
                <textarea
                  className="form-textarea"
                  placeholder="e.g., How should I prioritize features when resources are limited?"
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  rows={3}
                />
              </div>
              <button 
                type="button"
                className="btn btn-primary"
                onClick={handleCustomPrompt}
                disabled={!customPrompt.trim() || isThinking}
                style={{ width: '100%', marginBottom: 16 }}
              >
                {isThinking ? '🤔 Thinking...' : '✨ Ask AI'}
              </button>

              {aiResponse && (
                <div style={{ 
                  padding: 16, 
                  background: 'var(--bg-tertiary)', 
                  borderRadius: 'var(--radius-md)',
                  borderLeft: '3px solid var(--success)',
                  marginBottom: 16
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span>🤖</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--success)' }}>AI Response</span>
                  </div>
                  <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.6, whiteSpace: 'pre-wrap', margin: 0 }}>{aiResponse}</p>
                </div>
              )}

              <div style={{ paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
                <p className="form-hint" style={{ marginBottom: 8 }}>Quick prompts:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {[
                    'How do I write better user stories?',
                    'What metrics should I track?',
                    'How to prioritize features?',
                    'Stakeholder communication tips',
                  ].map(prompt => (
                    <button
                      key={prompt}
                      type="button"
                      className="btn btn-sm btn-secondary"
                      onClick={() => setCustomPrompt(prompt)}
                      style={{ fontSize: 11 }}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer" style={{ background: 'var(--bg-tertiary)' }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              💡 Using {AI_MODELS[selectedModel]?.name} • AI suggestions are for guidance only
            </span>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default AIAssistant;

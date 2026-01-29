import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';

function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { problems, features, personas, painPoints, prds, competitors, metrics } = useData();

  // Navigation items for quick access
  const navigationItems = [
    { type: 'nav', icon: '📊', title: 'Dashboard', path: '/' },
    { type: 'nav', icon: '🔍', title: 'Problem Discovery', path: '/problem-discovery' },
    { type: 'nav', icon: '📈', title: 'Feature Prioritization', path: '/prioritization' },
    { type: 'nav', icon: '👥', title: 'User Personas', path: '/personas' },
    { type: 'nav', icon: '😣', title: 'Pain Point Analyzer', path: '/pain-points' },
    { type: 'nav', icon: '📝', title: 'PRD Generator', path: '/prd-generator' },
    { type: 'nav', icon: '⚔️', title: 'Competitive Analysis', path: '/competitive' },
    { type: 'nav', icon: '📉', title: 'Metrics Tracker', path: '/metrics' },
  ];

  const search = useCallback((searchQuery) => {
    if (!searchQuery.trim()) {
      setResults(navigationItems);
      return;
    }

    const q = searchQuery.toLowerCase();
    const matches = [];

    // Search navigation
    navigationItems.forEach(item => {
      if (item.title.toLowerCase().includes(q)) {
        matches.push(item);
      }
    });

    // Search problems
    problems.forEach(item => {
      if (item.title?.toLowerCase().includes(q) || item.description?.toLowerCase().includes(q)) {
        matches.push({
          type: 'problem',
          icon: '🔍',
          title: item.title,
          subtitle: `Problem • ${item.framework}`,
          path: '/problem-discovery',
          id: item.id
        });
      }
    });

    // Search features
    features.forEach(item => {
      if (item.name?.toLowerCase().includes(q) || item.description?.toLowerCase().includes(q)) {
        matches.push({
          type: 'feature',
          icon: '✨',
          title: item.name,
          subtitle: `Feature • RICE: ${((item.reach * item.impact * item.confidence) / item.effort).toFixed(1)}`,
          path: '/prioritization',
          id: item.id
        });
      }
    });

    // Search personas
    personas.forEach(item => {
      if (item.name?.toLowerCase().includes(q) || item.role?.toLowerCase().includes(q)) {
        matches.push({
          type: 'persona',
          icon: '👤',
          title: item.name,
          subtitle: `Persona • ${item.role}`,
          path: '/personas',
          id: item.id
        });
      }
    });

    // Search pain points
    painPoints.forEach(item => {
      if (item.title?.toLowerCase().includes(q) || item.description?.toLowerCase().includes(q)) {
        matches.push({
          type: 'painpoint',
          icon: '😣',
          title: item.title,
          subtitle: `Pain Point • ${item.severity}`,
          path: '/pain-points',
          id: item.id
        });
      }
    });

    // Search PRDs
    prds.forEach(item => {
      if (item.title?.toLowerCase().includes(q)) {
        matches.push({
          type: 'prd',
          icon: '📝',
          title: item.title,
          subtitle: `PRD • ${item.status}`,
          path: '/prd-generator',
          id: item.id
        });
      }
    });

    // Search competitors
    competitors.forEach(item => {
      if (item.name?.toLowerCase().includes(q)) {
        matches.push({
          type: 'competitor',
          icon: '⚔️',
          title: item.name,
          subtitle: 'Competitor',
          path: '/competitive',
          id: item.id
        });
      }
    });

    // Search metrics
    metrics.forEach(item => {
      if (item.name?.toLowerCase().includes(q)) {
        matches.push({
          type: 'metric',
          icon: '📉',
          title: item.name,
          subtitle: `Metric • ${item.category}`,
          path: '/metrics',
          id: item.id
        });
      }
    });

    setResults(matches);
  }, [problems, features, personas, painPoints, prds, competitors, metrics]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults(navigationItems);
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    search(query);
    setSelectedIndex(0);
  }, [query, search]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const handleSelect = (item) => {
    navigate(item.path);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="search-modal-overlay" onClick={onClose}>
      <div className="search-modal" onClick={e => e.stopPropagation()}>
        <div className="search-modal-header">
          <span className="search-icon">🔍</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search or jump to..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="search-input"
          />
          <kbd className="search-kbd">ESC</kbd>
        </div>
        <div className="search-results">
          {results.length > 0 ? (
            results.map((result, index) => (
              <div
                key={`${result.type}-${result.id || index}`}
                className={`search-result-item ${index === selectedIndex ? 'selected' : ''}`}
                onClick={() => handleSelect(result)}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <span className="search-result-icon">{result.icon}</span>
                <div className="search-result-content">
                  <div className="search-result-title">{result.title}</div>
                  {result.subtitle && (
                    <div className="search-result-subtitle">{result.subtitle}</div>
                  )}
                </div>
                {result.type === 'nav' && <span className="search-result-hint">↵</span>}
              </div>
            ))
          ) : (
            <div className="search-no-results">
              <p>No results found for "{query}"</p>
            </div>
          )}
        </div>
        <div className="search-modal-footer">
          <span><kbd>↑↓</kbd> Navigate</span>
          <span><kbd>↵</kbd> Select</span>
          <span><kbd>esc</kbd> Close</span>
        </div>
      </div>
    </div>
  );
}

export default SearchModal;

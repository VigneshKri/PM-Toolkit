import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, useLocation } from 'react-router-dom';

// Pages
import Dashboard from './pages/Dashboard';
import ProblemDiscovery from './pages/ProblemDiscovery';
import FeaturePrioritization from './pages/FeaturePrioritization';
import PersonaBuilder from './pages/PersonaBuilder';
import PainPointAnalyzer from './pages/PainPointAnalyzer';
import PRDGenerator from './pages/PRDGenerator';
import CompetitiveAnalysis from './pages/CompetitiveAnalysis';
import MetricsTracker from './pages/MetricsTracker';
import OKRTracker from './pages/OKRTracker';
import SprintPlanning from './pages/SprintPlanning';
import StakeholderManagement from './pages/StakeholderManagement';
import RoadmapTimeline from './pages/RoadmapTimeline';
import IntegrationHub from './pages/IntegrationHub';

// Components
import SearchModal from './components/SearchModal';
import DataManager from './components/DataManager';
import AnalyticsPanel from './components/AnalyticsPanel';
import AIAssistant from './components/AIAssistant';
import { ToastProvider } from './components/Toast';
import OnboardingTour from './components/OnboardingTour';

// Context
import { DataProvider } from './context/DataContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ActivityProvider } from './context/ActivityContext';

// Hooks
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';

// Theme Toggle Component
function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <button 
      className="theme-toggle" 
      onClick={toggleTheme}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? '🌙' : '☀️'}
      <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
    </button>
  );
}

function Sidebar({ onOpenSearch, onOpenDataManager, onOpenAnalytics, onOpenAI }) {
  const location = useLocation();
  
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🎯</div>
        <div>
          <h1>PM Toolkit</h1>
          <span>Product Manager's Best Friend</span>
        </div>
      </div>
      
      {/* Quick Search Button */}
      <button className="sidebar-search-btn" onClick={onOpenSearch}>
        <span>🔍</span>
        <span>Quick Search</span>
        <kbd>⌘K</kbd>
      </button>

      <div className="sidebar-section">
        <div className="sidebar-section-title">AI Tools</div>
        <ul className="sidebar-nav">
          <li>
            <button onClick={onOpenAI} className="sidebar-nav-btn">
              <span className="icon">🤖</span>
              AI Assistant
              <span className="nav-badge">NEW</span>
            </button>
          </li>
        </ul>
      </div>
      
      <div className="sidebar-section">
        <div className="sidebar-section-title">Overview</div>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/" className={location.pathname === '/' ? 'active' : ''}>
              <span className="icon">📊</span>
              Dashboard
            </NavLink>
          </li>
        </ul>
      </div>
      
      <div className="sidebar-section">
        <div className="sidebar-section-title">Discovery</div>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/problem-discovery" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">🔍</span>
              Problem Discovery
            </NavLink>
          </li>
          <li>
            <NavLink to="/pain-points" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">😣</span>
              Pain Point Analyzer
            </NavLink>
          </li>
          <li>
            <NavLink to="/personas" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">👥</span>
              User Personas
            </NavLink>
          </li>
          <li>
            <NavLink to="/stakeholders" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">🤝</span>
              Stakeholders
            </NavLink>
          </li>
        </ul>
      </div>
      
      <div className="sidebar-section">
        <div className="sidebar-section-title">Planning</div>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/prioritization" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">📈</span>
              Feature Prioritization
            </NavLink>
          </li>
          <li>
            <NavLink to="/prd-generator" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">📝</span>
              PRD Generator
            </NavLink>
          </li>
          <li>
            <NavLink to="/roadmap" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">🗺️</span>
              Roadmap
            </NavLink>
          </li>
          <li>
            <NavLink to="/sprints" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">🏃</span>
              Sprint Planning
            </NavLink>
          </li>
        </ul>
      </div>
      
      <div className="sidebar-section">
        <div className="sidebar-section-title">Strategy</div>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/okrs" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">🎯</span>
              OKR Tracker
            </NavLink>
          </li>
          <li>
            <NavLink to="/competitive" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">⚔️</span>
              Competitive Analysis
            </NavLink>
          </li>
          <li>
            <NavLink to="/metrics" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">📉</span>
              Metrics Tracker
            </NavLink>
          </li>
        </ul>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Integrations</div>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/integrations" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">🔌</span>
              Integration Hub
            </NavLink>
          </li>
        </ul>
      </div>
      
      <div className="sidebar-section sidebar-footer">
        <div className="sidebar-section-title">Settings</div>
        <button className="theme-toggle" onClick={onOpenAnalytics} style={{ marginBottom: '8px' }}>
          📈
          <span>Analytics</span>
        </button>
        <ThemeToggle />
        <button className="theme-toggle" onClick={onOpenDataManager} style={{ marginTop: '8px' }}>
          💾
          <span>Data Manager</span>
        </button>
      </div>
    </aside>
  );
}

// Main App Content with modals
function AppContent() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [dataManagerOpen, setDataManagerOpen] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  
  // Initialize keyboard shortcuts
  useKeyboardShortcuts();
  
  // Listen for custom events from keyboard shortcuts
  useEffect(() => {
    const handleOpenSearch = () => setSearchOpen(true);
    const handleCloseModal = () => {
      setSearchOpen(false);
      setDataManagerOpen(false);
      setAnalyticsOpen(false);
      setAiAssistantOpen(false);
    };
    const handleExportData = () => setDataManagerOpen(true);
    const handleOpenAnalytics = (e) => {
      if (e.key === 'a' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setAnalyticsOpen(true);
      }
    };
    
    window.addEventListener('openSearch', handleOpenSearch);
    window.addEventListener('closeModal', handleCloseModal);
    window.addEventListener('exportData', handleExportData);
    window.addEventListener('keydown', handleOpenAnalytics);
    
    return () => {
      window.removeEventListener('openSearch', handleOpenSearch);
      window.removeEventListener('closeModal', handleCloseModal);
      window.removeEventListener('exportData', handleExportData);
      window.removeEventListener('keydown', handleOpenAnalytics);
    };
  }, []);

  // Check if user has completed onboarding
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return !localStorage.getItem('pm-toolkit-onboarded');
  });

  return (
    <div className="app">
      <Sidebar 
        onOpenSearch={() => setSearchOpen(true)} 
        onOpenDataManager={() => setDataManagerOpen(true)}
        onOpenAnalytics={() => setAnalyticsOpen(true)}
        onOpenAI={() => setAiAssistantOpen(true)}
      />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/problem-discovery" element={<ProblemDiscovery />} />
          <Route path="/prioritization" element={<FeaturePrioritization />} />
          <Route path="/personas" element={<PersonaBuilder />} />
          <Route path="/pain-points" element={<PainPointAnalyzer />} />
          <Route path="/prd-generator" element={<PRDGenerator />} />
          <Route path="/competitive" element={<CompetitiveAnalysis />} />
          <Route path="/metrics" element={<MetricsTracker />} />
          <Route path="/okrs" element={<OKRTracker />} />
          <Route path="/sprints" element={<SprintPlanning />} />
          <Route path="/stakeholders" element={<StakeholderManagement />} />
          <Route path="/roadmap" element={<RoadmapTimeline />} />
          <Route path="/integrations" element={<IntegrationHub />} />
        </Routes>
      </main>
      
      {/* Global Modals */}
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <DataManager isOpen={dataManagerOpen} onClose={() => setDataManagerOpen(false)} />
      <AnalyticsPanel isOpen={analyticsOpen} onClose={() => setAnalyticsOpen(false)} />
      <AIAssistant isOpen={aiAssistantOpen} onClose={() => setAiAssistantOpen(false)} />
      
      {/* Onboarding Tour */}
      {showOnboarding && <OnboardingTour onComplete={() => setShowOnboarding(false)} />}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ActivityProvider>
          <DataProvider>
            <Router>
              <AppContent />
            </Router>
          </DataProvider>
        </ActivityProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;

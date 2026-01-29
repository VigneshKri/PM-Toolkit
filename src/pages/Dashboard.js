import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useActivity } from '../context/ActivityContext';
import { useToast } from '../components/Toast';
import { loadSampleData } from '../utils/sampleData';
import { formatRelativeTime } from '../utils/helpers';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

function Dashboard() {
  const { 
    problems, features, personas, painPoints, metrics,
    setProblems, setFeatures, setPersonas, setPainPoints, setPrds, setCompetitors, setMetrics
  } = useData();
  const { activities, logActivity } = useActivity();
  const toast = useToast();
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);

  const totalItems = problems.length + features.length + personas.length + painPoints.length;
  const isNewUser = totalItems === 0;

  const handleLoadDemoData = () => {
    setIsLoadingDemo(true);
    setTimeout(() => {
      const counts = loadSampleData({
        setProblems, setFeatures, setPersonas, setPainPoints, setPrds, setCompetitors, setMetrics
      });
      logActivity('loaded', 'system', 'Demo Data', { itemCount: Object.values(counts).reduce((a, b) => a + b, 0) });
      toast.success(`Loaded ${Object.values(counts).reduce((a, b) => a + b, 0)} sample items!`);
      setIsLoadingDemo(false);
    }, 500);
  };

  const stats = [
    { icon: '🔍', label: 'Problems Identified', value: problems.length, color: '#6366f1' },
    { icon: '✨', label: 'Features Tracked', value: features.length, color: '#0ea5e9' },
    { icon: '👥', label: 'User Personas', value: personas.length, color: '#22c55e' },
    { icon: '😣', label: 'Pain Points', value: painPoints.length, color: '#f59e0b' },
  ];

  const quickActions = [
    {
      icon: '🔍',
      title: 'Problem Discovery',
      description: 'Frame problems clearly using proven templates and methodologies',
      path: '/problem-discovery',
      color: '#eef2ff',
    },
    {
      icon: '📈',
      title: 'Feature Prioritization',
      description: 'Use RICE scoring to prioritize your backlog effectively',
      path: '/prioritization',
      color: '#ecfeff',
    },
    {
      icon: '👥',
      title: 'User Personas',
      description: 'Create and manage detailed user personas',
      path: '/personas',
      color: '#f0fdf4',
    },
    {
      icon: '😣',
      title: 'Pain Point Analyzer',
      description: 'Categorize and prioritize user pain points',
      path: '/pain-points',
      color: '#fffbeb',
    },
    {
      icon: '📝',
      title: 'PRD Generator',
      description: 'Generate comprehensive product requirement documents',
      path: '/prd-generator',
      color: '#fef2f2',
    },
    {
      icon: '⚔️',
      title: 'Competitive Analysis',
      description: 'Compare your product against competitors',
      path: '/competitive',
      color: '#faf5ff',
    },
  ];

  // Calculate prioritized features
  const prioritizedFeatures = [...features]
    .map(f => ({
      ...f,
      riceScore: ((f.reach * f.impact * f.confidence) / f.effort).toFixed(1)
    }))
    .sort((a, b) => b.riceScore - a.riceScore)
    .slice(0, 5);

  // Get recent pain points
  const recentPainPoints = [...painPoints]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  // Chart data - Pain Points by Severity
  const painPointsBySeverity = [
    { name: 'Critical', value: painPoints.filter(p => p.severity === 'critical').length, color: '#ef4444' },
    { name: 'High', value: painPoints.filter(p => p.severity === 'high').length, color: '#f59e0b' },
    { name: 'Medium', value: painPoints.filter(p => p.severity === 'medium').length, color: '#6366f1' },
    { name: 'Low', value: painPoints.filter(p => p.severity === 'low').length, color: '#22c55e' },
  ].filter(d => d.value > 0);

  // Chart data - Features by RICE Score Range
  const featuresByScore = [
    { range: '0-10', count: features.filter(f => (f.reach * f.impact * f.confidence) / f.effort < 10).length },
    { range: '10-25', count: features.filter(f => {
      const score = (f.reach * f.impact * f.confidence) / f.effort;
      return score >= 10 && score < 25;
    }).length },
    { range: '25-50', count: features.filter(f => {
      const score = (f.reach * f.impact * f.confidence) / f.effort;
      return score >= 25 && score < 50;
    }).length },
    { range: '50+', count: features.filter(f => (f.reach * f.impact * f.confidence) / f.effort >= 50).length },
  ];

  // Metrics by category for line chart
  const metricsByCategory = metrics.reduce((acc, m) => {
    const cat = m.category || 'Other';
    if (!acc[cat]) acc[cat] = { category: cat, current: 0, target: 0, count: 0 };
    acc[cat].current += parseFloat(m.currentValue) || 0;
    acc[cat].target += parseFloat(m.targetValue) || 0;
    acc[cat].count += 1;
    return acc;
  }, {});
  const metricsChartData = Object.values(metricsByCategory);

  // Check if we have enough data for charts
  const hasChartData = painPoints.length > 0 || features.length > 0 || metrics.length > 0;

  // Get recent activities
  const recentActivities = activities.slice(0, 5);

  // Activity icon mapper
  const getActivityIcon = (entityType) => {
    const icons = {
      problem: '🔍',
      feature: '✨',
      persona: '👤',
      painPoint: '😣',
      prd: '📝',
      competitor: '⚔️',
      metric: '📊',
      system: '⚙️',
    };
    return icons[entityType] || '📌';
  };

  return (
    <div className="fade-in">
      {/* Welcome Banner for New Users */}
      {isNewUser ? (
        <div className="welcome-banner">
          <h2>Welcome to PM Toolkit! 🎯</h2>
          <p>Your all-in-one product management suite. Get started by exploring the tools or load sample data to see the app in action.</p>
          <div className="welcome-banner-actions">
            <button 
              className="btn" 
              onClick={handleLoadDemoData}
              disabled={isLoadingDemo}
            >
              {isLoadingDemo ? '⏳ Loading...' : '🚀 Load Demo Data'}
            </button>
            <Link to="/problem-discovery" className="btn btn-secondary">
              Start Fresh
            </Link>
          </div>
        </div>
      ) : (
        <div className="page-header">
          <h1>Dashboard</h1>
          <p>Overview of your product management activities</p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-4" style={{ marginBottom: '32px' }}>
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon" style={{ background: `${stat.color}20` }}>
              {stat.icon}
            </div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      {hasChartData && (
        <div className="grid grid-3" style={{ marginBottom: '32px' }}>
          {/* Pain Points Pie Chart */}
          {painPointsBySeverity.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Pain Points by Severity</h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={painPointsBySeverity}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {painPointsBySeverity.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Features Bar Chart */}
          {features.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Features by RICE Score</h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={featuresByScore}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="range" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'var(--card-bg)', 
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Metrics Progress */}
          {metricsChartData.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Metrics Overview</h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={metricsChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <YAxis dataKey="category" type="category" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} width={80} />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'var(--card-bg)', 
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="current" fill="#22c55e" name="Current" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="target" fill="#6366f1" name="Target" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Activity Feed */}
      {recentActivities.length > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <div className="card-header">
            <div>
              <h3 className="card-title">📋 Recent Activity</h3>
              <p className="card-subtitle">Your latest actions in the toolkit</p>
            </div>
          </div>
          <div className="activity-feed">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="activity-item">
                <span className="activity-icon">{getActivityIcon(activity.entityType)}</span>
                <div className="activity-content">
                  <span className="activity-action">{activity.action}</span>
                  <span className="activity-entity">"{activity.entityName}"</span>
                </div>
                <span className="activity-time">{formatRelativeTime(activity.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Quick Actions</h3>
            <p className="card-subtitle">Jump into any of these PM tools to get started</p>
          </div>
        </div>
        <div className="grid grid-3">
          {quickActions.map((action, index) => (
            <Link key={index} to={action.path} className="feature-card">
              <div className="feature-card-icon" style={{ background: action.color }}>
                {action.icon}
              </div>
              <h3>{action.title}</h3>
              <p>{action.description}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-2">
        {/* Top Prioritized Features */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Top Prioritized Features</h3>
              <p className="card-subtitle">Based on RICE scoring</p>
            </div>
            <Link to="/prioritization" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          {prioritizedFeatures.length > 0 ? (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th>RICE Score</th>
                  </tr>
                </thead>
                <tbody>
                  {prioritizedFeatures.map((feature) => (
                    <tr key={feature.id}>
                      <td>{feature.name}</td>
                      <td>
                        <span className={`score ${parseFloat(feature.riceScore) >= 50 ? 'score-high' : parseFloat(feature.riceScore) >= 20 ? 'score-medium' : 'score-low'}`}>
                          {feature.riceScore}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">📈</div>
              <h3>No features yet</h3>
              <p>Start by adding features to prioritize</p>
              <Link to="/prioritization" className="btn btn-primary">Add Feature</Link>
            </div>
          )}
        </div>

        {/* Recent Pain Points */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Recent Pain Points</h3>
              <p className="card-subtitle">Latest user pain points identified</p>
            </div>
            <Link to="/pain-points" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          {recentPainPoints.length > 0 ? (
            <div>
              {recentPainPoints.map((point) => (
                <div key={point.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--gray-100)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                      <div style={{ fontWeight: 500, marginBottom: 4 }}>{point.title}</div>
                      <div style={{ fontSize: 13, color: 'var(--gray-500)' }}>{point.category}</div>
                    </div>
                    <span className={`badge badge-${point.severity === 'critical' ? 'danger' : point.severity === 'high' ? 'warning' : point.severity === 'medium' ? 'primary' : 'gray'}`}>
                      {point.severity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">😣</div>
              <h3>No pain points yet</h3>
              <p>Start analyzing user pain points</p>
              <Link to="/pain-points" className="btn btn-primary">Add Pain Point</Link>
            </div>
          )}
        </div>
      </div>

      {/* Getting Started Tips */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">💡 Pro Tips for Product Managers</h3>
          </div>
        </div>
        <div className="grid grid-2" style={{ gap: 16 }}>
          <div style={{ padding: '16px', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
            <strong>Start with Problems, Not Solutions</strong>
            <p style={{ fontSize: 14, color: 'var(--gray-600)', marginTop: 4 }}>
              Use the Problem Discovery tool to clearly define the problem before jumping to solutions.
            </p>
          </div>
          <div style={{ padding: '16px', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
            <strong>Create Personas First</strong>
            <p style={{ fontSize: 14, color: 'var(--gray-600)', marginTop: 4 }}>
              Build user personas to better understand who you're building for before prioritizing features.
            </p>
          </div>
          <div style={{ padding: '16px', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
            <strong>Use RICE for Objectivity</strong>
            <p style={{ fontSize: 14, color: 'var(--gray-600)', marginTop: 4 }}>
              RICE scoring helps remove bias from prioritization decisions with data-driven approach.
            </p>
          </div>
          <div style={{ padding: '16px', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)' }}>
            <strong>Document Everything</strong>
            <p style={{ fontSize: 14, color: 'var(--gray-600)', marginTop: 4 }}>
              Use the PRD Generator to create comprehensive documentation for alignment across teams.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

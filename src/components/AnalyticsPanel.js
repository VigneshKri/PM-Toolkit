import React, { useMemo } from 'react';
import { useData } from '../context/DataContext';

function AnalyticsPanel({ isOpen, onClose }) {
  const { problems, features, personas, painPoints, prds, competitors, metrics } = useData();

  // Calculate comprehensive analytics
  const analytics = useMemo(() => {
    // Feature Analysis
    const featureAnalysis = features.map(f => ({
      ...f,
      riceScore: ((f.reach * f.impact * (f.confidence / 100)) / f.effort).toFixed(1)
    }));
    const avgRiceScore = featureAnalysis.length > 0 
      ? (featureAnalysis.reduce((acc, f) => acc + parseFloat(f.riceScore), 0) / featureAnalysis.length).toFixed(1)
      : 0;
    const highPriorityFeatures = featureAnalysis.filter(f => parseFloat(f.riceScore) >= 50).length;
    const quickWins = featureAnalysis.filter(f => f.effort <= 2 && f.impact >= 2).length;

    // Pain Point Analysis
    const criticalPainPoints = painPoints.filter(p => p.severity === 'critical').length;
    const highPainPoints = painPoints.filter(p => p.severity === 'high').length;
    const painPointsByCategory = painPoints.reduce((acc, p) => {
      acc[p.category || 'Other'] = (acc[p.category || 'Other'] || 0) + 1;
      return acc;
    }, {});
    const topPainCategory = Object.entries(painPointsByCategory)
      .sort((a, b) => b[1] - a[1])[0];

    // Persona Analysis - count by type for insights
    const personaCount = personas.length;
    const hasEnoughPersonas = personaCount >= 2;

    // Problem Status Distribution
    const problemsByStatus = problems.reduce((acc, p) => {
      acc[p.status || 'draft'] = (acc[p.status || 'draft'] || 0) + 1;
      return acc;
    }, {});
    const validatedProblems = problemsByStatus['validated'] || 0;

    // Metrics Health
    const metricsOnTrack = metrics.filter(m => {
      const current = parseFloat(m.currentValue) || 0;
      const target = parseFloat(m.targetValue) || 1;
      return current >= target * 0.8;
    }).length;

    // PRD Completeness
    const completePRDs = prds.filter(p => 
      p.title && p.objective && p.userStories && p.successMetrics
    ).length;

    // Competitive Position
    const competitorThreats = competitors.filter(c => 
      c.strengths && c.strengths.length > (c.weaknesses ? c.weaknesses.length : 0)
    ).length;

    // Overall Health Score (0-100)
    const healthFactors = [
      features.length > 0 ? Math.min(avgRiceScore / 50 * 25, 25) : 0,
      validatedProblems > 0 ? Math.min((validatedProblems / problems.length) * 25, 25) : 0,
      hasEnoughPersonas ? 15 : personaCount * 7.5,
      painPoints.length > 0 ? Math.min(15, painPoints.length * 3) : 0,
      metricsOnTrack > 0 ? Math.min((metricsOnTrack / metrics.length) * 20, 20) : 0,
    ];
    const healthScore = Math.round(healthFactors.reduce((a, b) => a + b, 0));

    // Generate insights
    const insights = [];
    
    if (criticalPainPoints > 0) {
      insights.push({
        type: 'warning',
        icon: '🚨',
        title: `${criticalPainPoints} Critical Pain Point${criticalPainPoints > 1 ? 's' : ''}`,
        description: 'These need immediate attention as they severely impact user experience.',
      });
    }

    if (quickWins > 0) {
      insights.push({
        type: 'success',
        icon: '⚡',
        title: `${quickWins} Quick Win${quickWins > 1 ? 's' : ''} Identified`,
        description: 'Low effort, high impact features that can deliver fast value.',
      });
    }

    if (highPriorityFeatures > 0) {
      insights.push({
        type: 'info',
        icon: '🎯',
        title: `${highPriorityFeatures} High Priority Feature${highPriorityFeatures > 1 ? 's' : ''}`,
        description: `Features with RICE score ≥50 should be prioritized.`,
      });
    }

    if (!hasEnoughPersonas) {
      insights.push({
        type: 'tip',
        icon: '💡',
        title: 'Add More Personas',
        description: 'Having 2-3 distinct personas helps focus feature decisions.',
      });
    }

    if (topPainCategory) {
      insights.push({
        type: 'info',
        icon: '📊',
        title: `"${topPainCategory[0]}" is Top Pain Area`,
        description: `${topPainCategory[1]} pain points in this category need focus.`,
      });
    }

    if (metrics.length > 0 && metricsOnTrack < metrics.length) {
      insights.push({
        type: 'warning',
        icon: '📉',
        title: `${metrics.length - metricsOnTrack} Metrics Below Target`,
        description: 'Review and adjust strategies for underperforming metrics.',
      });
    }

    if (competitorThreats > 0) {
      insights.push({
        type: 'warning',
        icon: '⚔️',
        title: `${competitorThreats} Strong Competitor${competitorThreats > 1 ? 's' : ''}`,
        description: 'Some competitors have more strengths than weaknesses.',
      });
    }

    return {
      totals: {
        problems: problems.length,
        features: features.length,
        personas: personas.length,
        painPoints: painPoints.length,
        prds: prds.length,
        competitors: competitors.length,
        metrics: metrics.length,
      },
      featureMetrics: {
        avgRiceScore,
        highPriority: highPriorityFeatures,
        quickWins,
      },
      painPointMetrics: {
        critical: criticalPainPoints,
        high: highPainPoints,
        topCategory: topPainCategory,
      },
      healthScore,
      insights,
      completePRDs,
      metricsOnTrack,
      validatedProblems,
    };
  }, [problems, features, personas, painPoints, prds, competitors, metrics]);

  if (!isOpen) return null;

  const getHealthColor = (score) => {
    if (score >= 70) return '#22c55e';
    if (score >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const getInsightBg = (type) => {
    switch (type) {
      case 'warning': return 'rgba(245, 158, 11, 0.1)';
      case 'success': return 'rgba(34, 197, 94, 0.1)';
      case 'info': return 'rgba(99, 102, 241, 0.1)';
      case 'tip': return 'rgba(147, 51, 234, 0.1)';
      default: return 'var(--gray-50)';
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal analytics-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 700 }}>
        <div className="modal-header">
          <h2>📈 Analytics & Insights</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {/* Health Score */}
          <div style={{ 
            textAlign: 'center', 
            padding: '24px',
            background: 'var(--gray-50)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: 24
          }}>
            <div style={{ 
              fontSize: 48, 
              fontWeight: 700, 
              color: getHealthColor(analytics.healthScore),
              lineHeight: 1
            }}>
              {analytics.healthScore}
            </div>
            <div style={{ fontSize: 14, color: 'var(--gray-500)', marginTop: 4 }}>
              Product Health Score
            </div>
            <div style={{ 
              marginTop: 12,
              height: 8,
              background: 'var(--gray-200)',
              borderRadius: 4,
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${analytics.healthScore}%`,
                height: '100%',
                background: getHealthColor(analytics.healthScore),
                borderRadius: 4,
                transition: 'width 0.5s ease'
              }} />
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(4, 1fr)', 
            gap: 12,
            marginBottom: 24
          }}>
            {[
              { label: 'Avg RICE', value: analytics.featureMetrics.avgRiceScore, icon: '📊' },
              { label: 'Quick Wins', value: analytics.featureMetrics.quickWins, icon: '⚡' },
              { label: 'Critical Issues', value: analytics.painPointMetrics.critical, icon: '🚨' },
              { label: 'On Track', value: `${analytics.metricsOnTrack}/${analytics.totals.metrics}`, icon: '✅' },
            ].map((metric, i) => (
              <div key={i} style={{
                padding: 16,
                background: 'var(--gray-50)',
                borderRadius: 'var(--radius-md)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: 20 }}>{metric.icon}</div>
                <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>{metric.value}</div>
                <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{metric.label}</div>
              </div>
            ))}
          </div>

          {/* Insights */}
          {analytics.insights.length > 0 && (
            <div>
              <h3 style={{ fontSize: 16, marginBottom: 12 }}>🔮 AI-Powered Insights</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {analytics.insights.map((insight, i) => (
                  <div key={i} style={{
                    padding: 16,
                    background: getInsightBg(insight.type),
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    gap: 12,
                    alignItems: 'flex-start'
                  }}>
                    <span style={{ fontSize: 24 }}>{insight.icon}</span>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>{insight.title}</div>
                      <div style={{ fontSize: 14, color: 'var(--gray-600)' }}>{insight.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Data Overview */}
          <div style={{ marginTop: 24 }}>
            <h3 style={{ fontSize: 16, marginBottom: 12 }}>📦 Data Overview</h3>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
              gap: 8
            }}>
              {[
                { label: 'Problems', value: analytics.totals.problems, icon: '🔍' },
                { label: 'Features', value: analytics.totals.features, icon: '✨' },
                { label: 'Personas', value: analytics.totals.personas, icon: '👤' },
                { label: 'Pain Points', value: analytics.totals.painPoints, icon: '😣' },
                { label: 'PRDs', value: analytics.totals.prds, icon: '📝' },
                { label: 'Competitors', value: analytics.totals.competitors, icon: '⚔️' },
                { label: 'Metrics', value: analytics.totals.metrics, icon: '📊' },
              ].map((item, i) => (
                <div key={i} style={{
                  padding: '12px 8px',
                  background: 'var(--gray-50)',
                  borderRadius: 'var(--radius-sm)',
                  textAlign: 'center'
                }}>
                  <span style={{ marginRight: 4 }}>{item.icon}</span>
                  <span style={{ fontWeight: 600 }}>{item.value}</span>
                  <div style={{ fontSize: 11, color: 'var(--gray-500)', marginTop: 2 }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPanel;

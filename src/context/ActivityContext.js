import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const ActivityContext = createContext();

export function useActivity() {
  const context = useContext(ActivityContext);
  if (!context) {
    throw new Error('useActivity must be used within an ActivityProvider');
  }
  return context;
}

const MAX_ACTIVITIES = 50;

export function ActivityProvider({ children }) {
  const [activities, setActivities] = useState(() => {
    const saved = localStorage.getItem('pm-toolkit-activities');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('pm-toolkit-activities', JSON.stringify(activities));
  }, [activities]);

  const logActivity = useCallback((action, entityType, entityName, details = {}) => {
    const activity = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      action,
      entityType,
      entityName,
      details,
      timestamp: new Date().toISOString(),
    };

    setActivities(prev => {
      const updated = [activity, ...prev].slice(0, MAX_ACTIVITIES);
      return updated;
    });
  }, []);

  const clearActivities = useCallback(() => {
    setActivities([]);
  }, []);

  const getRecentActivities = useCallback((limit = 10) => {
    return activities.slice(0, limit);
  }, [activities]);

  const getActivitiesByType = useCallback((entityType) => {
    return activities.filter(a => a.entityType === entityType);
  }, [activities]);

  const value = useMemo(() => ({
    activities,
    logActivity,
    clearActivities,
    getRecentActivities,
    getActivitiesByType,
  }), [activities, logActivity, clearActivities, getRecentActivities, getActivitiesByType]);

  return (
    <ActivityContext.Provider value={value}>
      {children}
    </ActivityContext.Provider>
  );
}

// Activity types for consistent logging
export const ActivityTypes = {
  PROBLEM: 'problem',
  FEATURE: 'feature',
  PERSONA: 'persona',
  PAIN_POINT: 'painPoint',
  PRD: 'prd',
  COMPETITOR: 'competitor',
  METRIC: 'metric',
  SYSTEM: 'system',
};

export const ActivityActions = {
  CREATE: 'created',
  UPDATE: 'updated',
  DELETE: 'deleted',
  EXPORT: 'exported',
  IMPORT: 'imported',
  VIEW: 'viewed',
};

export default ActivityProvider;

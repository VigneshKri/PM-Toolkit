// Data Export/Import utilities
export const exportToJSON = (data, filename = 'pm-toolkit-data') => {
  const exportData = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    data: data
  };
  
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const importFromJSON = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        if (importedData.data) {
          resolve(importedData.data);
        } else {
          // Support for older format without wrapper
          resolve(importedData);
        }
      } catch (error) {
        reject(new Error('Invalid JSON file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};

// Format date for display
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Format relative time
export const formatRelativeTime = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return formatDate(dateString);
};

// Calculate RICE score
export const calculateRICE = (reach, impact, confidence, effort) => {
  if (!effort || effort === 0) return 0;
  return ((reach * impact * confidence) / effort).toFixed(1);
};

// Get severity color
export const getSeverityColor = (severity) => {
  const colors = {
    critical: '#ef4444',
    high: '#f59e0b',
    medium: '#6366f1',
    low: '#22c55e'
  };
  return colors[severity] || '#64748b';
};

// Get status color
export const getStatusColor = (status) => {
  const colors = {
    new: '#6366f1',
    investigating: '#f59e0b',
    validated: '#22c55e',
    addressed: '#64748b'
  };
  return colors[status] || '#64748b';
};

// Truncate text
export const truncate = (text, length = 50) => {
  if (!text) return '';
  return text.length > length ? text.substring(0, length) + '...' : text;
};

// Generate unique ID
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Debounce function
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Calculate completion percentage
export const calculateCompletion = (items, field = 'status', completeValue = 'addressed') => {
  if (!items || items.length === 0) return 0;
  const completed = items.filter(item => item[field] === completeValue).length;
  return Math.round((completed / items.length) * 100);
};

// Group items by a field
export const groupBy = (items, field) => {
  return items.reduce((groups, item) => {
    const value = item[field] || 'Other';
    if (!groups[value]) {
      groups[value] = [];
    }
    groups[value].push(item);
    return groups;
  }, {});
};

// Sort items by field
export const sortBy = (items, field, direction = 'asc') => {
  return [...items].sort((a, b) => {
    const aVal = a[field];
    const bVal = b[field];
    
    if (typeof aVal === 'string') {
      return direction === 'asc' 
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    
    return direction === 'asc' ? aVal - bVal : bVal - aVal;
  });
};

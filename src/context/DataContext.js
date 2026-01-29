import React, { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const DataContext = createContext();

export function useData() {
  return useContext(DataContext);
}

export function DataProvider({ children }) {
  // Problems State
  const [problems, setProblems] = useState(() => {
    const saved = localStorage.getItem('pm-toolkit-problems');
    return saved ? JSON.parse(saved) : [];
  });

  // Features State
  const [features, setFeatures] = useState(() => {
    const saved = localStorage.getItem('pm-toolkit-features');
    return saved ? JSON.parse(saved) : [];
  });

  // Personas State
  const [personas, setPersonas] = useState(() => {
    const saved = localStorage.getItem('pm-toolkit-personas');
    return saved ? JSON.parse(saved) : [];
  });

  // Pain Points State
  const [painPoints, setPainPoints] = useState(() => {
    const saved = localStorage.getItem('pm-toolkit-painpoints');
    return saved ? JSON.parse(saved) : [];
  });

  // PRDs State
  const [prds, setPrds] = useState(() => {
    const saved = localStorage.getItem('pm-toolkit-prds');
    return saved ? JSON.parse(saved) : [];
  });

  // Competitors State
  const [competitors, setCompetitors] = useState(() => {
    const saved = localStorage.getItem('pm-toolkit-competitors');
    return saved ? JSON.parse(saved) : [];
  });

  // Metrics State
  const [metrics, setMetrics] = useState(() => {
    const saved = localStorage.getItem('pm-toolkit-metrics');
    return saved ? JSON.parse(saved) : [];
  });

  // OKRs State
  const [okrs, setOkrs] = useState(() => {
    const saved = localStorage.getItem('pm-toolkit-okrs');
    return saved ? JSON.parse(saved) : [];
  });

  // Sprints State
  const [sprints, setSprints] = useState(() => {
    const saved = localStorage.getItem('pm-toolkit-sprints');
    return saved ? JSON.parse(saved) : [];
  });

  // Stakeholders State
  const [stakeholders, setStakeholders] = useState(() => {
    const saved = localStorage.getItem('pm-toolkit-stakeholders');
    return saved ? JSON.parse(saved) : [];
  });

  // Roadmap Items State
  const [roadmapItems, setRoadmapItems] = useState(() => {
    const saved = localStorage.getItem('pm-toolkit-roadmap');
    return saved ? JSON.parse(saved) : [];
  });

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('pm-toolkit-problems', JSON.stringify(problems));
  }, [problems]);

  useEffect(() => {
    localStorage.setItem('pm-toolkit-features', JSON.stringify(features));
  }, [features]);

  useEffect(() => {
    localStorage.setItem('pm-toolkit-personas', JSON.stringify(personas));
  }, [personas]);

  useEffect(() => {
    localStorage.setItem('pm-toolkit-painpoints', JSON.stringify(painPoints));
  }, [painPoints]);

  useEffect(() => {
    localStorage.setItem('pm-toolkit-prds', JSON.stringify(prds));
  }, [prds]);

  useEffect(() => {
    localStorage.setItem('pm-toolkit-competitors', JSON.stringify(competitors));
  }, [competitors]);

  useEffect(() => {
    localStorage.setItem('pm-toolkit-metrics', JSON.stringify(metrics));
  }, [metrics]);

  useEffect(() => {
    localStorage.setItem('pm-toolkit-okrs', JSON.stringify(okrs));
  }, [okrs]);

  useEffect(() => {
    localStorage.setItem('pm-toolkit-sprints', JSON.stringify(sprints));
  }, [sprints]);

  useEffect(() => {
    localStorage.setItem('pm-toolkit-stakeholders', JSON.stringify(stakeholders));
  }, [stakeholders]);

  useEffect(() => {
    localStorage.setItem('pm-toolkit-roadmap', JSON.stringify(roadmapItems));
  }, [roadmapItems]);

  // Problem CRUD
  const addProblem = (problem) => {
    const newProblem = { ...problem, id: uuidv4(), createdAt: new Date().toISOString() };
    setProblems([...problems, newProblem]);
    return newProblem;
  };

  const updateProblem = (id, updates) => {
    setProblems(problems.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProblem = (id) => {
    setProblems(problems.filter(p => p.id !== id));
  };

  // Feature CRUD
  const addFeature = (feature) => {
    const newFeature = { ...feature, id: uuidv4(), createdAt: new Date().toISOString() };
    setFeatures([...features, newFeature]);
    return newFeature;
  };

  const updateFeature = (id, updates) => {
    setFeatures(features.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const deleteFeature = (id) => {
    setFeatures(features.filter(f => f.id !== id));
  };

  // Persona CRUD
  const addPersona = (persona) => {
    const newPersona = { ...persona, id: uuidv4(), createdAt: new Date().toISOString() };
    setPersonas([...personas, newPersona]);
    return newPersona;
  };

  const updatePersona = (id, updates) => {
    setPersonas(personas.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deletePersona = (id) => {
    setPersonas(personas.filter(p => p.id !== id));
  };

  // Pain Point CRUD
  const addPainPoint = (painPoint) => {
    const newPainPoint = { ...painPoint, id: uuidv4(), createdAt: new Date().toISOString() };
    setPainPoints([...painPoints, newPainPoint]);
    return newPainPoint;
  };

  const updatePainPoint = (id, updates) => {
    setPainPoints(painPoints.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deletePainPoint = (id) => {
    setPainPoints(painPoints.filter(p => p.id !== id));
  };

  // PRD CRUD
  const addPRD = (prd) => {
    const newPRD = { ...prd, id: uuidv4(), createdAt: new Date().toISOString() };
    setPrds([...prds, newPRD]);
    return newPRD;
  };

  const updatePRD = (id, updates) => {
    setPrds(prds.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deletePRD = (id) => {
    setPrds(prds.filter(p => p.id !== id));
  };

  // Competitor CRUD
  const addCompetitor = (competitor) => {
    const newCompetitor = { ...competitor, id: uuidv4(), createdAt: new Date().toISOString() };
    setCompetitors([...competitors, newCompetitor]);
    return newCompetitor;
  };

  const updateCompetitor = (id, updates) => {
    setCompetitors(competitors.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteCompetitor = (id) => {
    setCompetitors(competitors.filter(c => c.id !== id));
  };

  // Metrics CRUD
  const addMetric = (metric) => {
    const newMetric = { ...metric, id: uuidv4(), createdAt: new Date().toISOString() };
    setMetrics([...metrics, newMetric]);
    return newMetric;
  };

  const updateMetric = (id, updates) => {
    setMetrics(metrics.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const deleteMetric = (id) => {
    setMetrics(metrics.filter(m => m.id !== id));
  };

  const value = {
    // Data
    problems,
    features,
    personas,
    painPoints,
    prds,
    competitors,
    metrics,
    okrs,
    sprints,
    stakeholders,
    roadmapItems,
    // Setters for import
    setProblems,
    setFeatures,
    setPersonas,
    setPainPoints,
    setPrds,
    setCompetitors,
    setMetrics,
    setOkrs,
    setSprints,
    setStakeholders,
    setRoadmapItems,
    // Problem methods
    addProblem,
    updateProblem,
    deleteProblem,
    // Feature methods
    addFeature,
    updateFeature,
    deleteFeature,
    // Persona methods
    addPersona,
    updatePersona,
    deletePersona,
    // Pain Point methods
    addPainPoint,
    updatePainPoint,
    deletePainPoint,
    // PRD methods
    addPRD,
    updatePRD,
    deletePRD,
    // Competitor methods
    addCompetitor,
    updateCompetitor,
    deleteCompetitor,
    // Metric methods
    addMetric,
    updateMetric,
    deleteMetric,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

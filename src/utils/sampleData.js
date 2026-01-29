// Sample data generator for demo purposes
// This helps recruiters/interviewers see the app in action immediately

export const sampleProblems = [
  {
    id: 'demo-prob-1',
    title: 'Users abandon checkout due to complex form',
    description: 'User research shows 67% of users abandon cart at the payment form step due to too many required fields',
    framework: 'jtbd',
    status: 'validated',
    priority: 'high',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-prob-2',
    title: 'Mobile users cannot complete key workflows',
    description: 'Analytics show mobile conversion is 3x lower than desktop. Core features not optimized for touch.',
    framework: '5whys',
    status: 'investigating',
    priority: 'critical',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-prob-3',
    title: 'Onboarding completion rate below industry standard',
    description: 'Only 23% of new users complete onboarding vs 40% industry benchmark',
    framework: 'hypothesis',
    status: 'new',
    priority: 'medium',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const sampleFeatures = [
  {
    id: 'demo-feat-1',
    name: 'One-Click Checkout',
    description: 'Allow returning customers to purchase with saved payment methods in a single click',
    reach: 5000,
    impact: 3,
    confidence: 0.8,
    effort: 4,
    status: 'planned',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-feat-2',
    name: 'Progressive Onboarding',
    description: 'Break onboarding into smaller steps spread across first week of usage',
    reach: 8000,
    impact: 2,
    confidence: 0.5,
    effort: 3,
    status: 'in-progress',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-feat-3',
    name: 'Mobile-First Redesign',
    description: 'Complete redesign of core workflows optimized for mobile-first experience',
    reach: 12000,
    impact: 3,
    confidence: 0.8,
    effort: 8,
    status: 'planned',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-feat-4',
    name: 'AI-Powered Recommendations',
    description: 'Use machine learning to suggest products based on browsing history',
    reach: 15000,
    impact: 2,
    confidence: 0.5,
    effort: 12,
    status: 'backlog',
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-feat-5',
    name: 'Real-time Inventory Updates',
    description: 'Show live stock levels to create urgency and reduce overselling',
    reach: 3000,
    impact: 1,
    confidence: 1,
    effort: 2,
    status: 'completed',
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const samplePersonas = [
  {
    id: 'demo-persona-1',
    name: 'Sarah Chen',
    role: 'Busy Professional',
    age: '32',
    location: 'San Francisco, CA',
    bio: 'Marketing manager at a tech startup. Values efficiency and quality over price.',
    goals: ['Save time on routine purchases', 'Discover new products easily', 'Track orders seamlessly'],
    frustrations: ['Complex checkout processes', 'Poor mobile experience', 'Lack of order tracking'],
    techSavviness: 'high',
    quote: 'I don\'t have time for complicated checkouts. If it takes more than 2 clicks, I\'m gone.',
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-persona-2',
    name: 'Michael Torres',
    role: 'Budget-Conscious Parent',
    age: '45',
    location: 'Austin, TX',
    bio: 'Father of three, works in construction. Looks for deals and family-friendly products.',
    goals: ['Find best prices', 'Buy in bulk easily', 'Set up recurring orders'],
    frustrations: ['Hidden fees at checkout', 'Difficulty comparing prices', 'No family account sharing'],
    techSavviness: 'medium',
    quote: 'I need to see the total price upfront. No surprises at checkout.',
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-persona-3',
    name: 'Emma Williams',
    role: 'Gen-Z Early Adopter',
    age: '24',
    location: 'New York, NY',
    bio: 'Social media influencer and design student. Loves trying new products and sharing finds.',
    goals: ['Discover trending products', 'Share wishlists with friends', 'Get exclusive early access'],
    frustrations: ['Boring shopping experience', 'No social features', 'Slow shipping options'],
    techSavviness: 'high',
    quote: 'If I can\'t share it or screenshot it easily, what\'s the point?',
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const samplePainPoints = [
  {
    id: 'demo-pain-1',
    title: 'Checkout form requires too many fields',
    description: '15+ required fields causing friction. Competitors average 6-8 fields.',
    category: 'usability',
    severity: 'critical',
    status: 'validated',
    frequency: 'constant',
    affectedPersonas: ['demo-persona-1', 'demo-persona-3'],
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-pain-2',
    title: 'Search results not relevant',
    description: 'Users report searching 3-4 times before finding products. No typo tolerance.',
    category: 'functionality',
    severity: 'high',
    status: 'investigating',
    frequency: 'often',
    affectedPersonas: ['demo-persona-2'],
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-pain-3',
    title: 'Page load time over 5 seconds on mobile',
    description: 'Performance audits show 5.2s average load time. Target is under 3s.',
    category: 'performance',
    severity: 'high',
    status: 'new',
    frequency: 'constant',
    affectedPersonas: ['demo-persona-1', 'demo-persona-2', 'demo-persona-3'],
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-pain-4',
    title: 'No guest checkout option',
    description: 'Forcing account creation. 34% of users cite this in exit surveys.',
    category: 'usability',
    severity: 'critical',
    status: 'validated',
    frequency: 'constant',
    affectedPersonas: ['demo-persona-1'],
    createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-pain-5',
    title: 'Confusing return policy',
    description: 'Return policy buried in footer. Users unsure if items are returnable.',
    category: 'content',
    severity: 'medium',
    status: 'new',
    frequency: 'sometimes',
    affectedPersonas: ['demo-persona-2'],
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const samplePRDs = [
  {
    id: 'demo-prd-1',
    title: 'One-Click Checkout PRD',
    status: 'in-review',
    overview: 'Enable returning customers to complete purchases with a single click using saved payment and shipping information.',
    problemStatement: 'Our checkout abandonment rate is 67%, significantly higher than the 45% industry average. User research indicates the primary friction point is the lengthy checkout form.',
    goals: [
      'Reduce checkout abandonment by 30%',
      'Increase mobile conversion by 25%',
      'Improve customer satisfaction score by 15 points'
    ],
    userStories: [
      'As a returning customer, I want to purchase with one click so I can save time',
      'As a user, I want to manage my saved payment methods so I feel secure',
      'As a mobile user, I want a simplified checkout so I can buy on the go'
    ],
    successMetrics: [
      { metric: 'Checkout completion rate', target: '55%', current: '33%' },
      { metric: 'Time to purchase', target: '<30s', current: '4m 30s' },
      { metric: 'Mobile conversion', target: '3%', current: '1.2%' }
    ],
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const sampleCompetitors = [
  {
    id: 'demo-comp-1',
    name: 'CompetitorX',
    website: 'https://competitorx.com',
    description: 'Market leader with 35% market share. Known for fast shipping and great UX.',
    strengths: ['Fast checkout', 'Same-day delivery', 'Excellent mobile app'],
    weaknesses: ['Higher prices', 'Limited product range', 'Poor customer service'],
    ratings: {
      'User Experience': 5,
      'Mobile App': 5,
      'Pricing': 2,
      'Customer Support': 3,
      'Product Range': 3,
    },
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-comp-2',
    name: 'RivalCo',
    website: 'https://rivalco.com',
    description: 'Budget-focused competitor targeting price-sensitive customers.',
    strengths: ['Lowest prices', 'Wide product range', 'Good loyalty program'],
    weaknesses: ['Slow shipping', 'Outdated website', 'Limited payment options'],
    ratings: {
      'User Experience': 2,
      'Mobile App': 2,
      'Pricing': 5,
      'Customer Support': 3,
      'Product Range': 5,
    },
    createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const sampleMetrics = [
  {
    id: 'demo-metric-1',
    name: 'Monthly Active Users',
    category: 'Acquisition',
    currentValue: 45000,
    targetValue: 60000,
    unit: 'users',
    trend: 'up',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-metric-2',
    name: 'Activation Rate',
    category: 'Activation',
    currentValue: 23,
    targetValue: 40,
    unit: '%',
    trend: 'up',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-metric-3',
    name: 'Weekly Retention',
    category: 'Retention',
    currentValue: 35,
    targetValue: 50,
    unit: '%',
    trend: 'stable',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-metric-4',
    name: 'Average Order Value',
    category: 'Revenue',
    currentValue: 68,
    targetValue: 85,
    unit: '$',
    trend: 'up',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-metric-5',
    name: 'NPS Score',
    category: 'Referral',
    currentValue: 32,
    targetValue: 50,
    unit: 'points',
    trend: 'down',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const loadSampleData = (setters) => {
  const { setProblems, setFeatures, setPersonas, setPainPoints, setPrds, setCompetitors, setMetrics } = setters;
  
  setProblems(sampleProblems);
  setFeatures(sampleFeatures);
  setPersonas(samplePersonas);
  setPainPoints(samplePainPoints);
  setPrds(samplePRDs);
  setCompetitors(sampleCompetitors);
  setMetrics(sampleMetrics);
  
  return {
    problems: sampleProblems.length,
    features: sampleFeatures.length,
    personas: samplePersonas.length,
    painPoints: samplePainPoints.length,
    prds: samplePRDs.length,
    competitors: sampleCompetitors.length,
    metrics: sampleMetrics.length,
  };
};

import React, { useState, useEffect } from 'react';

const tourSteps = [
  {
    target: '.sidebar-logo',
    title: 'Welcome to PM Toolkit! 👋',
    content: 'Your all-in-one product management toolkit. Let me show you around!',
    position: 'right',
  },
  {
    target: '.sidebar-search-btn',
    title: 'Quick Search',
    content: 'Press ⌘K (or Ctrl+K) anytime to search across all your data or quickly navigate to any page.',
    position: 'right',
  },
  {
    target: '[href="/problem-discovery"]',
    title: 'Problem Discovery',
    content: 'Start here! Frame problems using proven frameworks like Jobs-to-be-Done, 5 Whys, and Hypothesis testing.',
    position: 'right',
  },
  {
    target: '[href="/prioritization"]',
    title: 'RICE Prioritization',
    content: 'Prioritize features objectively using the RICE framework (Reach, Impact, Confidence, Effort).',
    position: 'right',
  },
  {
    target: '[href="/personas"]',
    title: 'User Personas',
    content: 'Create detailed user personas to understand who you\'re building for.',
    position: 'right',
  },
  {
    target: '.theme-toggle',
    title: 'Customize Your Experience',
    content: 'Toggle dark/light mode and access data management tools. You can also export/import your data anytime!',
    position: 'right',
  },
];

function OnboardingTour({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState(null);

  useEffect(() => {
    const step = tourSteps[currentStep];
    if (step) {
      const element = document.querySelector(step.target);
      if (element) {
        const rect = element.getBoundingClientRect();
        setTargetRect(rect);
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentStep]);

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem('pm-toolkit-onboarded', 'true');
    onComplete();
  };

  const handleSkip = () => {
    handleComplete();
  };

  const step = tourSteps[currentStep];
  
  // Calculate tooltip position
  const getTooltipStyle = () => {
    if (!targetRect) return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    
    return {
      top: targetRect.top + targetRect.height / 2,
      left: targetRect.right + 20,
      transform: 'translateY(-50%)',
    };
  };

  return (
    <div className="onboarding-overlay">
      {/* Spotlight */}
      {targetRect && (
        <div
          className="onboarding-spotlight"
          style={{
            top: targetRect.top - 8,
            left: targetRect.left - 8,
            width: targetRect.width + 16,
            height: targetRect.height + 16,
          }}
        />
      )}

      {/* Tooltip */}
      <div className="onboarding-tooltip" style={getTooltipStyle()}>
        <div className="onboarding-tooltip-header">
          <span className="onboarding-step-indicator">
            {currentStep + 1} of {tourSteps.length}
          </span>
          <button className="onboarding-skip" onClick={handleSkip}>
            Skip tour
          </button>
        </div>
        
        <h3 className="onboarding-title">{step.title}</h3>
        <p className="onboarding-content">{step.content}</p>
        
        <div className="onboarding-actions">
          {currentStep > 0 && (
            <button className="btn btn-secondary btn-sm" onClick={handlePrev}>
              Previous
            </button>
          )}
          <button className="btn btn-primary btn-sm" onClick={handleNext}>
            {currentStep === tourSteps.length - 1 ? 'Get Started' : 'Next'}
          </button>
        </div>

        {/* Progress dots */}
        <div className="onboarding-progress">
          {tourSteps.map((_, index) => (
            <div
              key={index}
              className={`onboarding-dot ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default OnboardingTour;

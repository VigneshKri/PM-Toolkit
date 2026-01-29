import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export function useKeyboardShortcuts() {
  const navigate = useNavigate();
  const { toggleTheme } = useTheme();

  const handleKeyDown = useCallback((event) => {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const modifier = isMac ? event.metaKey : event.ctrlKey;

    // Ignore if user is typing in an input
    if (
      event.target.tagName === 'INPUT' ||
      event.target.tagName === 'TEXTAREA' ||
      event.target.isContentEditable
    ) {
      // Only allow Escape in inputs
      if (event.key === 'Escape') {
        event.target.blur();
      }
      return;
    }

    // Ctrl/Cmd + K - Open search (handled by SearchModal)
    if (modifier && event.key === 'k') {
      event.preventDefault();
      window.dispatchEvent(new CustomEvent('openSearch'));
      return;
    }

    // Ctrl/Cmd + D - Toggle dark mode
    if (modifier && event.key === 'd') {
      event.preventDefault();
      toggleTheme();
      return;
    }

    // Ctrl/Cmd + E - Export data
    if (modifier && event.key === 'e') {
      event.preventDefault();
      window.dispatchEvent(new CustomEvent('exportData'));
      return;
    }

    // Navigation shortcuts (with G prefix like GitHub)
    if (event.key === 'g') {
      // Store that g was pressed
      window._gPressed = true;
      setTimeout(() => {
        window._gPressed = false;
      }, 1000);
      return;
    }

    if (window._gPressed) {
      event.preventDefault();
      switch (event.key) {
        case 'h':
          navigate('/');
          break;
        case 'p':
          navigate('/problem-discovery');
          break;
        case 'f':
          navigate('/prioritization');
          break;
        case 'u':
          navigate('/personas');
          break;
        case 'a':
          navigate('/pain-points');
          break;
        case 'r':
          navigate('/prd-generator');
          break;
        case 'c':
          navigate('/competitive');
          break;
        case 'm':
          navigate('/metrics');
          break;
        default:
          break;
      }
      window._gPressed = false;
    }

    // Escape - Close modals
    if (event.key === 'Escape') {
      window.dispatchEvent(new CustomEvent('closeModal'));
    }
  }, [navigate, toggleTheme]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

export default useKeyboardShortcuts;

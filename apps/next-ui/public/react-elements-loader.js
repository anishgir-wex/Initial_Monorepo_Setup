/**
 * React Elements Loader Script
 * This script is loaded by Angular to register React web components
 * It exposes the registration function globally
 */

(function() {
  'use strict';
  
  // This will be replaced by webpack with the actual module
  // For now, we'll create a placeholder that Angular can call
  console.log('[React Elements Loader] Script loaded');
  
  // Wait for Next.js to be ready, then expose the module
  function exposeReactElements() {
    // Check if we're in Next.js context (the script is loaded from Next.js)
    if (typeof window !== 'undefined') {
      // Try to access the module from Next.js's global scope
      // Since this script runs in Next.js context, we can access Next.js globals
      const checkForModule = setInterval(() => {
        // The module should be available from Next.js's react-elements.ts
        // We'll register it when the page loads
        if (window.__REACT_ELEMENTS_MODULE__) {
          console.log('[React Elements Loader] ✓ Module found, components should be registered');
          clearInterval(checkForModule);
        }
      }, 100);
      
      setTimeout(() => clearInterval(checkForModule), 5000);
    }
  }
  
  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', exposeReactElements);
  } else {
    exposeReactElements();
  }
})();


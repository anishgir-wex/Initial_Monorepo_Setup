/**
 * React Components Registration Script
 * This script registers React components as web components
 * It can be loaded by Angular to register components in its page context
 */

(function() {
  'use strict';
  
  // Check if React and ReactDOM are available
  if (typeof window.React === 'undefined' || typeof window.ReactDOM === 'undefined') {
    console.error('[React Components] React or ReactDOM not available on window object');
    console.error('[React Components] Make sure Next.js has loaded and exposed React/ReactDOM');
    return;
  }
  
  // Check if createReactWebComponent is available
  if (typeof window.__REACT_ELEMENTS_MODULE__ === 'undefined' || 
      !window.__REACT_ELEMENTS_MODULE__.createReactWebComponent) {
    console.error('[React Components] createReactWebComponent not available');
    console.error('[React Components] Make sure Next.js has loaded react-elements module');
    return;
  }
  
  const { createReactWebComponent } = window.__REACT_ELEMENTS_MODULE__;
  const React = window.React;
  const ReactDOM = window.ReactDOM;
  
  // ReactButton component (inline for simplicity)
  function ReactButton({ label, onClick }) {
    return React.createElement('button', { onClick }, label);
  }
  
  // Register react-button if not already registered
  if (!customElements.get('react-button')) {
    const ReactButtonElement = createReactWebComponent(ReactButton, {
      observedAttributes: ['label'],
      mapProps: (el) => ({
        label: el.getAttribute('label') || '',
        onClick: () =>
          el.dispatchEvent(
            new CustomEvent('onClick', { bubbles: true })
          ),
      }),
    });
    
    customElements.define('react-button', ReactButtonElement);
    console.log('[React Components] ✓ react-button registered');
  } else {
    console.log('[React Components] react-button already registered');
  }
})();


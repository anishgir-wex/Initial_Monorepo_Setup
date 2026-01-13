/**
 * React Elements Module - Exposed via Module Federation
 * This module exports React components and web component utilities
 * for use in Angular and other frameworks
 */

import { createReactWebComponent } from './utils/createReactWebComponent';
import { ReactButton } from './components/ReactButton';

// Re-export the simple createReactWebComponent utility
export { createReactWebComponent };

/**
 * Register React components as web components
 * This function is called by Angular after loading this module
 */
export function registerReactWebComponents() {
  if (typeof window === 'undefined') {
    return false;
  }

  // Register ReactButton as a web component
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
    console.log('[React Web Components] ✓ react-button registered');
  }
  
  // Expose the module globally for fallback access from Angular
  (window as any).__REACT_ELEMENTS_MODULE__ = {
    registerReactWebComponents,
    createReactWebComponent,
  };
  console.log('[React Web Components] Module exposed globally on window.__REACT_ELEMENTS_MODULE__');
  
  return true;
}

// Expose the module globally immediately for fallback access from Angular
if (typeof window !== 'undefined') {
  (window as any).__REACT_ELEMENTS_MODULE__ = {
    registerReactWebComponents,
    createReactWebComponent,
  };
  console.log('[React Web Components] Module exposed globally on window.__REACT_ELEMENTS_MODULE__');
}

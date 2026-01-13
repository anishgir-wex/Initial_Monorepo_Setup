'use client';

import { useEffect } from 'react';
import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
// Import react-elements to ensure it loads and exposes the module globally
// This allows Angular to access React components via fallback
import { registerReactWebComponents } from '../react-elements';

export function AppProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Expose React and ReactDOM globally for Angular FIRST
    (window as any).React = React;
    (window as any).ReactDOM = {
      ...ReactDOM,
      createRoot: ReactDOM.createRoot,
      render: (element: any, container: HTMLElement) => {
        const root = ReactDOM.createRoot(container);
        root.render(element);
        return root;
      },
      unmountComponentAtNode: (container: HTMLElement) => {
        container.innerHTML = '';
      },
    };
    
    console.log('[Next.js] React and ReactDOM exposed globally');
    
    // Register React web components immediately
    const registered = registerReactWebComponents();
    
    if (registered) {
      console.log('[Next.js] ✓ React web components registered');
      console.log('[Next.js] Available custom elements:', customElements.get('react-button') ? 'react-button ✓' : 'react-button ✗');
    }
    
    // Register React components globally for Angular to use
    if (typeof window !== 'undefined') {
      if (!(window as any).__REACT_COMPONENTS__) {
        (window as any).__REACT_COMPONENTS__ = {};
      }
      
      // Dispatch event to notify that React components are ready
      window.dispatchEvent(new CustomEvent('react-components-ready', {
        detail: { components: Object.keys((window as any).__REACT_COMPONENTS__) }
      }));
      
      // Also store in sessionStorage so Angular can detect it
      try {
        sessionStorage.setItem('__REACT_COMPONENTS_READY__', 'true');
      } catch (e) {
        // Ignore if sessionStorage not available
      }
    }
  }, []);

  return <>{children}</>;
}


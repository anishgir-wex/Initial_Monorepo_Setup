'use client';

import { useEffect } from 'react';
import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
// Import react-elements to ensure it loads and exposes the module globally
// This allows Angular to access React components via fallback
import '../react-elements';

export function AppProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Expose React and ReactDOM globally for Angular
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
    
    // Register React components globally for Angular to use
    if (typeof window !== 'undefined') {
      if (!(window as any).__REACT_COMPONENTS__) {
        (window as any).__REACT_COMPONENTS__ = {};
      }
      
      // Also store in localStorage so Angular can access it (cross-origin)
      try {
        localStorage.setItem('__REACT_COMPONENTS_READY__', 'true');
        // Store component names
        const componentNames = Object.keys((window as any).__REACT_COMPONENTS__);
        localStorage.setItem('__REACT_COMPONENT_NAMES__', JSON.stringify(componentNames));
        console.log('[Next.js] React components exposed globally:', componentNames);
      } catch (e) {
        // localStorage might not be available
        console.warn('[Next.js] Could not store component info in localStorage:', e);
      }
      
      // Dispatch event
      window.dispatchEvent(new CustomEvent('react-components-ready', {
        detail: { components: Object.keys((window as any).__REACT_COMPONENTS__) }
      }));
      
      // Also try to register React web components if the module is available
      // This helps with the fallback mechanism
      if ((window as any).__REACT_ELEMENTS_MODULE__) {
        const reactElements = (window as any).__REACT_ELEMENTS_MODULE__;
        if (reactElements && reactElements.registerReactWebComponents) {
          reactElements.registerReactWebComponents();
        }
      }
    }
  }, []);

  return <>{children}</>;
}


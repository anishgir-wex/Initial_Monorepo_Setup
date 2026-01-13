/**
 * React Elements Module - Exposed via Module Federation
 * This module exports React components and web component utilities
 * for use in Angular and other frameworks
 */

import React from 'react';
import ReactDOM from 'react-dom/client';

/**
 * Web Component Wrapper Utility
 * Converts any React component into a Web Component
 */
type Options = {
  observedAttributes?: string[];
  mapProps?: (el: HTMLElement) => Record<string, any>;
};

export function createReactWebComponent(
  ReactComponent: React.FC<any>,
  options: Options = {}
) {
  return class ReactCustomElement extends HTMLElement {
    private root?: ReactDOM.Root;

    static get observedAttributes() {
      return options.observedAttributes || [];
    }

    connectedCallback() {
      if (!this.root) {
        this.root = ReactDOM.createRoot(this);
      }
      this.render();
    }

    disconnectedCallback() {
      this.root?.unmount();
    }

    attributeChangedCallback() {
      this.render();
    }

    render() {
      const props =
        options.mapProps?.(this) ?? this.getPropsFromElement();

      const element = React.createElement(ReactComponent, props);
      this.root?.render(element);
    }

    private getPropsFromElement() {
      const props: Record<string, any> = {};

      Object.keys(this).forEach((key) => {
        props[key] = (this as any)[key];
      });

      return props;
    }
  };
}

/**
 * Register React components as web components
 * This function is called by Angular after loading this module
 */
export function registerReactWebComponents() {
  // Placeholder for future React web component registration
  console.log('[React Web Components] No components to register yet');
  
  // Expose the module globally for fallback access from Angular
  if (typeof window !== 'undefined') {
    (window as any).__REACT_ELEMENTS_MODULE__ = {
      registerReactWebComponents,
      createReactWebComponent,
    };
    console.log('[React Web Components] Module exposed globally on window.__REACT_ELEMENTS_MODULE__');
  }
  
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

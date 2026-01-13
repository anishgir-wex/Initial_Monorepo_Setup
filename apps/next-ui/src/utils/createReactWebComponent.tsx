import React from 'react';
import ReactDOM from 'react-dom/client';

type Options = {
  observedAttributes?: string[];
  mapProps?: (el: HTMLElement) => Record<string, any>;
};

export function createReactWebComponent(
  ReactComponent: React.FC<any>,
  options: Options = {}
) {
  return class ReactCustomElement extends HTMLElement {
    #root?: ReactDOM.Root;

    static get observedAttributes() {
      return options.observedAttributes || [];
    }

    connectedCallback() {
      console.log('[ReactCustomElement] connectedCallback called');
      
      // Get React and ReactDOM - try global first (for cross-app usage), then fallback to imports
      const ReactLib = (window as any).React || React;
      const ReactDOMLib = (window as any).ReactDOM || ReactDOM;
      
      if (!ReactLib || !ReactDOMLib) {
        console.error('[ReactCustomElement] React or ReactDOM not available');
        console.error('[ReactCustomElement] window.React:', !!((window as any).React));
        console.error('[ReactCustomElement] window.ReactDOM:', !!((window as any).ReactDOM));
        return;
      }
      
      if (!this.#root) {
        this.#root = ReactDOMLib.createRoot(this);
        console.log('[ReactCustomElement] React root created');
      }
      this.render();
    }

    disconnectedCallback() {
      console.log('[ReactCustomElement] disconnectedCallback called');
      this.#root?.unmount();
    }

    attributeChangedCallback() {
      console.log('[ReactCustomElement] attributeChangedCallback called');
      this.render();
    }

    render() {
      const props =
        options.mapProps?.(this) ?? this.#getPropsFromElement();

      // Get React - try global first, then fallback to import
      const ReactLib = (window as any).React || React;
      
      if (!ReactLib) {
        console.error('[ReactCustomElement] React not available for rendering');
        return;
      }
      
      if (!this.#root) {
        console.warn('[ReactCustomElement] Root not available, skipping render');
        return;
      }
      
      console.log('[ReactCustomElement] Rendering with props:', props);
      this.#root.render(ReactLib.createElement(ReactComponent, props));
    }

    #getPropsFromElement() {
      const props: Record<string, any> = {};

      Object.keys(this).forEach((key) => {
        props[key] = (this as any)[key];
      });

      return props;
    }
  };
}


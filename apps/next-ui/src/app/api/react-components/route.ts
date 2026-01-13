import { NextResponse } from 'next/server';

/**
 * Component registry metadata (server-safe)
 * This avoids importing React components in server-side code
 */
const COMPONENT_REGISTRY_METADATA = {
  'react-button': {
    tagName: 'react-button',
    observedAttributes: ['label'],
  },
  // Add more components here as needed
} as const;

/**
 * Handle CORS preflight requests
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

/**
 * API endpoint that returns a script to register React components
 * This script can be loaded by Angular to register components in its page context
 * It includes the full createReactWebComponent implementation and all component definitions
 */
export async function GET() {
  try {
    // Validate registry exists
    if (!COMPONENT_REGISTRY_METADATA || Object.keys(COMPONENT_REGISTRY_METADATA).length === 0) {
      throw new Error('COMPONENT_REGISTRY_METADATA is empty or not defined');
    }

    // Generate component definitions as JavaScript strings
    const componentDefinitions = Object.entries(COMPONENT_REGISTRY_METADATA).map(([key, config]) => {
    const componentName = key.replace(/-/g, '') + 'Component';
    return `
    // ${config.tagName} component
    function ${componentName}(props) {
      const React = window.React;
      if (!React) {
        console.error('[${config.tagName}] React not available');
        return null;
      }
      ${getComponentImplementation(key, config)}
    }`;
  }).join('\n');

  // Generate registration code for all components
  const registrationCode = Object.entries(COMPONENT_REGISTRY_METADATA).map(([key, config]) => {
    const componentName = key.replace(/-/g, '') + 'Component';
    const mapPropsCode = getMapPropsCode(key, config);
    
    return `
      if (!customElements.get('${config.tagName}')) {
        try {
          const ${componentName}Element = createReactWebComponent(${componentName}, {
            observedAttributes: ${JSON.stringify(config.observedAttributes)},
            mapProps: ${mapPropsCode},
          });
          customElements.define('${config.tagName}', ${componentName}Element);
          console.log('[React Components Script] ✓ ${config.tagName} registered');
          registeredCount++;
        } catch (error) {
          console.error('[React Components Script] Failed to register ${config.tagName}:', error);
        }
      } else {
        console.log('[React Components Script] ${config.tagName} already registered');
        registeredCount++;
      }`;
  }).join('\n');

  const script = `
(function() {
  'use strict';
  
  console.log('[React Components Script] Loading...');
  
  // createReactWebComponent implementation (standalone)
  function createReactWebComponent(ReactComponent, options) {
    return class ReactCustomElement extends HTMLElement {
      #root;
      
      static get observedAttributes() {
        return options.observedAttributes || [];
      }
      
      connectedCallback() {
        if (!this.#root) {
          const ReactDOM = window.ReactDOM;
          if (!ReactDOM) {
            console.error('[ReactCustomElement] ReactDOM not available');
            return;
          }
          this.#root = ReactDOM.createRoot(this);
        }
        this.render();
      }
      
      disconnectedCallback() {
        this.#root?.unmount();
      }
      
      attributeChangedCallback() {
        this.render();
      }
      
      render() {
        const React = window.React;
        const ReactDOM = window.ReactDOM;
        
        if (!React || !ReactDOM || !this.#root) {
          return;
        }
        
        const props = options.mapProps ? options.mapProps(this) : this.#getPropsFromElement();
        this.#root.render(React.createElement(ReactComponent, props));
      }
      
      #getPropsFromElement() {
        const props = {};
        Object.keys(this).forEach((key) => {
          props[key] = this[key];
        });
        return props;
      }
    };
  }
  
  ${componentDefinitions}
  
  // Register function
  function registerWhenReady() {
    if (typeof window.React === 'undefined' || typeof window.ReactDOM === 'undefined') {
      console.warn('[React Components Script] React/ReactDOM not available');
      return false;
    }
    
    let registeredCount = 0;
    const totalComponents = ${Object.keys(COMPONENT_REGISTRY_METADATA).length};
    
    ${registrationCode}
    
    return registeredCount === totalComponents;
  }
  
  // Try immediately
  if (registerWhenReady()) {
    console.log('[React Components Script] ✓ All components registered');
    return;
  }
  
  // Wait and retry
  let attempts = 0;
  const maxAttempts = 20;
  const interval = setInterval(() => {
    attempts++;
    if (registerWhenReady() || attempts >= maxAttempts) {
      clearInterval(interval);
      if (attempts >= maxAttempts) {
        console.error('[React Components Script] Failed to register after waiting');
      } else {
        console.log('[React Components Script] ✓ All components registered');
      }
    }
  }, 500);
})();
`;

    return new NextResponse(script, {
      headers: {
        'Content-Type': 'application/javascript',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  } catch (error) {
    console.error('[API] Error generating React components script:', error);
    return new NextResponse(
      JSON.stringify({ 
        error: 'Failed to generate component script',
        message: error instanceof Error ? error.message : 'Unknown error'
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      }
    );
  }
}

/**
 * Get component implementation as string
 * Maps component configs to their JavaScript implementations
 */
function getComponentImplementation(key: string, config: any): string {
  switch (key) {
    case 'react-button':
      return `return React.createElement('button', { onClick: props.onClick }, props.label);`;
    // Add more component implementations here:
    // case 'react-input':
    //   return \`return React.createElement('input', { 
    //     value: props.value, 
    //     placeholder: props.placeholder,
    //     onChange: props.onChange 
    //   });\`;
    default:
      return `return React.createElement('div', null, 'Component ${key} not implemented');`;
  }
}

/**
 * Get mapProps function as string
 * Converts the mapProps function from config to executable JavaScript
 */
function getMapPropsCode(key: string, config: any): string {
  switch (key) {
    case 'react-button':
      return `(el) => ({
        label: el.getAttribute('label') || '',
        onClick: () => el.dispatchEvent(new CustomEvent('onClick', { bubbles: true })),
      })`;
    // Add more mapProps implementations here:
    // case 'react-input':
    //   return \`(el) => ({
    //     value: el.getAttribute('value') || '',
    //     placeholder: el.getAttribute('placeholder') || '',
    //     onChange: (e) => el.dispatchEvent(new CustomEvent('change', { detail: e.target.value, bubbles: true })),
    //   })\`;
    default:
      return `(el) => ({})`;
  }
}


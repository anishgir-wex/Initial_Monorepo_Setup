/**
 * Angular Elements - Expose Angular components as Web Components
 * This module registers Angular components for use in other frameworks
 */

import { createCustomElement } from '@angular/elements';
import { Injector } from '@angular/core';
import { ANGULAR_COMPONENTS_REGISTRY } from './config/angular-components.config';

/**
 * Create Angular web components
 * This function registers Angular components as custom elements
 */
export function createAngularWebComponents(injector: Injector): void {
  if (typeof customElements === 'undefined') {
    console.warn('[Angular Elements] customElements API not available');
    return;
  }

  let registeredCount = 0;

  Object.entries(ANGULAR_COMPONENTS_REGISTRY).forEach(([key, config]) => {
    try {
      // Check if already registered
      if (customElements.get(config.tagName)) {
        console.log(`[Angular Elements] ${config.tagName} already registered`);
        registeredCount++;
        return;
      }

      // Create custom element from Angular component
      const elementConstructor = createCustomElement(config.component, { injector });
      customElements.define(config.tagName, elementConstructor);
      
      console.log(`[Angular Elements] ✓ ${config.tagName} registered`);
      registeredCount++;
    } catch (error) {
      console.error(`[Angular Elements] Failed to register ${config.tagName}:`, error);
    }
  });

  console.log(`[Angular Elements] Registered ${registeredCount} component(s)`);
  
  // Expose globally for React to access
  if (typeof window !== 'undefined') {
    (window as any).__ANGULAR_ELEMENTS_READY__ = true;
    (window as any).__ANGULAR_COMPONENTS__ = Object.keys(ANGULAR_COMPONENTS_REGISTRY);
    
    // Dispatch event to notify that Angular components are ready
    window.dispatchEvent(new CustomEvent('angular-components-ready', {
      detail: { components: Object.keys(ANGULAR_COMPONENTS_REGISTRY) }
    }));
    
    // Also store in a way that's easy to check
    console.log('[Angular Elements] Components exposed globally:', Object.keys(ANGULAR_COMPONENTS_REGISTRY));
  }
}


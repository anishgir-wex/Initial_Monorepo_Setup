/**
 * React Components Configuration
 * Defines all React components that should be registered as Web Components
 * for use in Angular and other frameworks
 */

import { ReactButton } from '../components/ReactButton';

export interface ReactComponentConfig {
  /** The React component function/class */
  component: React.FC<any>;
  /** The custom element tag name (e.g., 'react-button') */
  tagName: string;
  /** Attributes to observe for changes */
  observedAttributes: string[];
  /** Function to map element attributes/properties to React props */
  mapProps: (el: HTMLElement) => Record<string, any>;
}

/**
 * Registry of all React components to be exposed as Web Components
 */
export const REACT_COMPONENTS_REGISTRY: Record<string, ReactComponentConfig> = {
  'react-button': {
    component: ReactButton,
    tagName: 'react-button',
    observedAttributes: ['label'],
    mapProps: (el) => ({
      label: el.getAttribute('label') || '',
      onClick: () =>
        el.dispatchEvent(new CustomEvent('onClick', { bubbles: true })),
    }),
  },
  // Add more components here as needed:
  // 'react-input': {
  //   component: ReactInput,
  //   tagName: 'react-input',
  //   observedAttributes: ['value', 'placeholder'],
  //   mapProps: (el) => ({
  //     value: el.getAttribute('value') || '',
  //     placeholder: el.getAttribute('placeholder') || '',
  //     onChange: (e: any) => el.dispatchEvent(new CustomEvent('change', { detail: e.target.value, bubbles: true })),
  //   }),
  // },
};

/**
 * Get all component tag names
 */
export function getComponentTagNames(): string[] {
  return Object.keys(REACT_COMPONENTS_REGISTRY);
}

/**
 * Get component config by tag name
 */
export function getComponentConfig(tagName: string): ReactComponentConfig | undefined {
  return REACT_COMPONENTS_REGISTRY[tagName];
}


/**
 * Angular Components Configuration
 * Defines all Angular components that should be registered as Web Components
 * for use in React and other frameworks
 */

import { AngularButtonComponent } from '../app/components/button/button.component';

export interface AngularComponentConfig {
  /** The Angular component class */
  component: any;
  /** The custom element tag name (e.g., 'angular-button') */
  tagName: string;
  /** Input properties to expose as attributes */
  inputs: string[];
  /** Output events to expose */
  outputs: string[];
}

/**
 * Registry of all Angular components to be exposed as Web Components
 */
export const ANGULAR_COMPONENTS_REGISTRY: Record<string, AngularComponentConfig> = {
  'angular-button': {
    component: AngularButtonComponent,
    tagName: 'angular-button',
    inputs: ['label', 'backgroundColor', 'textColor', 'padding', 'border', 'borderRadius', 'buttonClass'],
    outputs: ['onClick'],
  },
  // Add more components here as needed:
  // 'angular-input': {
  //   component: AngularInputComponent,
  //   tagName: 'angular-input',
  //   inputs: ['value', 'placeholder'],
  //   outputs: ['onChange'],
  // },
};

/**
 * Get all component tag names
 */
export function getAngularComponentTagNames(): string[] {
  return Object.keys(ANGULAR_COMPONENTS_REGISTRY);
}

/**
 * Get component config by tag name
 */
export function getAngularComponentConfig(tagName: string): AngularComponentConfig | undefined {
  return ANGULAR_COMPONENTS_REGISTRY[tagName];
}


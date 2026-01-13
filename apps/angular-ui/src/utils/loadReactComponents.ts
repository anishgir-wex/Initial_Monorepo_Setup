/**
 * Load React components from Next.js
 * 
 * IMPORTANT: Custom elements must be registered in the same page context.
 * Since Next.js and Angular run on different ports, we need to load React/ReactDOM
 * and the registration code into Angular's page.
 * 
 * Approach: Use CDN React/ReactDOM, then load registration code from Next.js API
 */

const NEXT_JS_URL = 'http://localhost:3000';
const REACT_VERSION = '18.2.0';

/**
 * Configuration for which React components to load
 * Add component tag names here as you add more React components
 */
export const REACT_COMPONENTS_TO_LOAD = [
  'react-button',
  // Add more component tag names here as needed:
  // 'react-input',
  // 'react-card',
  // etc.
] as const;

export type ReactComponentTagName = typeof REACT_COMPONENTS_TO_LOAD[number];

async function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    
    const script = document.createElement('script');
    script.src = src;
    script.type = 'text/javascript';
    script.crossOrigin = 'anonymous';
    script.async = true;
    
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load: ${src}`));
    
    document.head.appendChild(script);
  });
}

/**
 * Check if all required React components are registered
 */
function areAllComponentsRegistered(componentTags: readonly string[]): boolean {
  return componentTags.every(tag => customElements.get(tag) !== undefined);
}

/**
 * Get list of missing components
 */
function getMissingComponents(componentTags: readonly string[]): string[] {
  return componentTags.filter(tag => customElements.get(tag) === undefined);
}

/**
 * Load React components from Next.js
 * @param componentTags - Optional array of component tag names to load. If not provided, uses REACT_COMPONENTS_TO_LOAD
 * @returns Promise<boolean> - true if all components are loaded successfully
 */
export async function loadReactComponents(
  componentTags: readonly string[] = REACT_COMPONENTS_TO_LOAD
): Promise<boolean> {
  try {
    // Check if all components are already registered
    if (areAllComponentsRegistered(componentTags)) {
      console.log('[Angular] ✓ All React components already registered:', componentTags);
      return true;
    }
    
    const missing = getMissingComponents(componentTags);
    console.log('[Angular] Loading React components:', componentTags);
    if (missing.length > 0) {
      console.log('[Angular] Missing components:', missing);
    }

    console.log('[Angular] Loading React components...');
    
    // Step 1: Wait for React/ReactDOM if not ready yet (they may be loading from index.html)
    if (!(window as any).React || !(window as any).ReactDOM) {
      console.log('[Angular] Waiting for React and ReactDOM to load...');
      try {
        // Wait up to 2 seconds for React/ReactDOM to load (they're loading from index.html)
        let attempts = 0;
        const maxAttempts = 20; // 2 seconds
        while (attempts < maxAttempts && (!(window as any).React || !(window as any).ReactDOM)) {
          await new Promise(resolve => setTimeout(resolve, 100));
          attempts++;
        }
        
        // If still not available, load them now
        if (!(window as any).React || !(window as any).ReactDOM) {
          console.log('[Angular] Loading React and ReactDOM from CDN...');
          await Promise.all([
            loadScript(`https://unpkg.com/react@${REACT_VERSION}/umd/react.development.js`),
            loadScript(`https://unpkg.com/react-dom@${REACT_VERSION}/umd/react-dom.development.js`),
          ]);
        }
        console.log('[Angular] ✓ React and ReactDOM ready');
      } catch (error) {
        console.error('[Angular] Failed to load React from CDN:', error);
      }
    }
    
    // Step 2: Load the registration code from Next.js API (in parallel with React loading)
    console.log('[Angular] Loading registration code from Next.js...');
    const registrationPromise = (async () => {
      try {
        const response = await fetch(`${NEXT_JS_URL}/api/react-components`, {
          mode: 'cors',
          credentials: 'omit',
          cache: 'default', // Allow browser caching
        });
        
        if (!response.ok) {
          throw new Error(`Failed to fetch registration script: ${response.statusText}`);
        }
        
        const scriptText = await response.text();
        
        // Execute the script
        const script = document.createElement('script');
        script.textContent = scriptText;
        document.head.appendChild(script);
        console.log('[Angular] ✓ Registration script executed');
        return true;
      } catch (error) {
        console.warn('[Angular] Could not load registration script:', error);
        return false;
      }
    })();
    
    // Wait for registration script to execute
    await registrationPromise;
    
    // Poll for component registration instead of fixed delay (faster)
    let registrationAttempts = 0;
    const maxRegistrationAttempts = 10; // 500ms total
    while (registrationAttempts < maxRegistrationAttempts && !areAllComponentsRegistered(componentTags)) {
      await new Promise(resolve => setTimeout(resolve, 50)); // Check every 50ms
      registrationAttempts++;
    }
    
    // Check if all components are registered
    if (areAllComponentsRegistered(componentTags)) {
      console.log('[Angular] ✓ All React components registered:', componentTags);
      return true;
    } else {
      const stillMissing = getMissingComponents(componentTags);
      console.warn('[Angular] ⚠️ Registration script ran but some components not found:', stillMissing);
    }
    
    // Step 3: Fallback - wait for manual registration (user visits Next.js)
    console.log('[Angular] Waiting for React components...');
    
    return new Promise<boolean>((resolve) => {
      const maxAttempts = 20; // 10 seconds
      let attempts = 0;
      
      const checkInterval = setInterval(() => {
        attempts++;
        
        if (areAllComponentsRegistered(componentTags)) {
          console.log('[Angular] ✓ All React components found:', componentTags);
          clearInterval(checkInterval);
          resolve(true);
          return;
        }
        
        if (attempts % 5 === 0) {
          const stillMissing = getMissingComponents(componentTags);
          console.log(`[Angular] Waiting... (${attempts}/${maxAttempts}) - Still missing:`, stillMissing);
        }
        
        if (attempts >= maxAttempts) {
          clearInterval(checkInterval);
          const stillMissing = getMissingComponents(componentTags);
          console.warn('[Angular] ⚠️ React components not available');
          console.warn('[Angular] Missing components:', stillMissing);
          console.warn('[Angular] Visit http://localhost:3000 first, then refresh this page');
          resolve(false);
        }
      }, 500);
    });
  } catch (error) {
    console.error('[Angular] ❌ Failed to load React components:', error);
    return false;
  }
}


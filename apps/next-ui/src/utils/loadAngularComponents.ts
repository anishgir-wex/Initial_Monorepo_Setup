/**
 * Load Angular components from Angular app
 * 
 * IMPORTANT: Custom elements must be registered in the same page context.
 * Since Angular and Next.js run on different ports, we need to load Angular's
 * JavaScript bundles to get the registered custom elements.
 * 
 * Approach: Load Angular bundle to get registered custom elements
 */

const ANGULAR_URL = 'http://localhost:4200';

/**
 * Configuration for which Angular components to load
 * Add component tag names here as you add more Angular components
 */
export const ANGULAR_COMPONENTS_TO_LOAD = [
  'angular-button',
  // Add more component tag names here as needed:
  // 'angular-input',
  // 'angular-card',
  // etc.
] as const;

export type AngularComponentTagName = typeof ANGULAR_COMPONENTS_TO_LOAD[number];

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
 * Check if all required Angular components are registered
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
 * Load Angular components from Angular app
 * @param componentTags - Optional array of component tag names to load. If not provided, uses ANGULAR_COMPONENTS_TO_LOAD
 * @returns Promise<boolean> - true if all components are loaded successfully
 */
export async function loadAngularComponents(
  componentTags: readonly string[] = ANGULAR_COMPONENTS_TO_LOAD
): Promise<boolean> {
  try {
    // Check if all components are already registered
    if (areAllComponentsRegistered(componentTags)) {
      console.log('[Next.js] ✓ All Angular components already registered:', componentTags);
      return true;
    }
    
    const missing = getMissingComponents(componentTags);
    console.log('[Next.js] Loading Angular components:', componentTags);
    if (missing.length > 0) {
      console.log('[Next.js] Missing components:', missing);
    }

    // Step 1: Try to load Angular's bundles to bootstrap the app
    console.log('[Next.js] Loading Angular bundles...');
    try {
      const response = await fetch(`${ANGULAR_URL}/`, {
        mode: 'cors',
        credentials: 'omit',
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch Angular app: ${response.statusText}`);
      }
      
      const html = await response.text();
      
      // Extract script tags
      const scriptRegex = /<script[^>]+src=["']([^"']+\.js)["'][^>]*>/gi;
      const scripts: string[] = [];
      let match;
      
      while ((match = scriptRegex.exec(html)) !== null) {
        let src = match[1];
        if (!src.startsWith('http')) {
          src = src.startsWith('/') ? `${ANGULAR_URL}${src}` : `${ANGULAR_URL}/${src}`;
        }
        scripts.push(src);
      }
      
      console.log(`[Next.js] Found ${scripts.length} Angular scripts`);
      
      // Load bundles in order: polyfills -> runtime -> main
      // This ensures Angular bootstraps properly
      const polyfillsBundle = scripts.find(s => s.includes('polyfills'));
      const runtimeBundle = scripts.find(s => s.includes('runtime'));
      const mainBundle = scripts.find(s => s.includes('main') && !s.includes('polyfills'));
      
      const bundlesToLoad = [polyfillsBundle, runtimeBundle, mainBundle].filter(Boolean) as string[];
      
      if (bundlesToLoad.length > 0) {
        // Create a hidden app-root element BEFORE loading bundles
        // Angular's bootstrap code looks for this element when main.js executes
        if (!document.querySelector('app-root')) {
          const appRoot = document.createElement('app-root');
          appRoot.style.display = 'none';
          appRoot.style.visibility = 'hidden';
          appRoot.style.position = 'absolute';
          appRoot.style.left = '-9999px';
          appRoot.style.width = '1px';
          appRoot.style.height = '1px';
          appRoot.style.overflow = 'hidden';
          document.body.appendChild(appRoot);
          console.log('[Next.js] Created hidden app-root for Angular bootstrap');
        }
        
        console.log('[Next.js] Loading Angular bundles in order...');
        for (const bundle of bundlesToLoad) {
          console.log(`[Next.js] Loading: ${bundle}`);
          try {
            await loadScript(bundle);
          } catch (error) {
            console.warn(`[Next.js] Failed to load bundle ${bundle}:`, error);
          }
        }
        console.log('[Next.js] ✓ All Angular bundles loaded');
        
        // Wait for Angular to bootstrap and register custom elements
        // Angular bootstraps asynchronously when main.js executes
        console.log('[Next.js] Waiting for Angular to bootstrap and register components...');
        
        // Poll to check if Angular bootstrapped and components registered
        let bootstrapAttempts = 0;
        const maxBootstrapAttempts = 30; // 3 seconds
        while (bootstrapAttempts < maxBootstrapAttempts && !areAllComponentsRegistered(componentTags)) {
          await new Promise(resolve => setTimeout(resolve, 100));
          bootstrapAttempts++;
          
          // Check if Angular bootstrapped (app-root might have content or Angular signals)
          const appRoot = document.querySelector('app-root');
          if (appRoot && (appRoot.innerHTML || appRoot.children.length > 0)) {
            console.log('[Next.js] Angular bootstrap detected (app-root has content)');
            // Give it a bit more time to register components
            await new Promise(resolve => setTimeout(resolve, 500));
            break;
          }
          
          // Check for Angular elements ready flag
          if ((window as any).__ANGULAR_ELEMENTS_READY__) {
            console.log('[Next.js] Angular elements ready flag detected');
            break;
          }
        }
        
        if (areAllComponentsRegistered(componentTags)) {
          console.log('[Next.js] ✓ Components registered after bootstrap');
        } else {
          console.warn('[Next.js] Components not registered after bootstrap attempt');
        }
      } else {
        console.warn('[Next.js] No Angular bundles found to load');
      }
    } catch (error) {
      console.warn('[Next.js] Could not load Angular bundles:', error);
      console.warn('[Next.js] Make sure Angular is running on port 4200');
    }
    
    // Step 2: Poll for component registration
    // Also listen for the angular-components-ready event
    let registrationAttempts = 0;
    const maxRegistrationAttempts = 30; // 3 seconds
    
    // Set up event listener for Angular components ready
    const componentsReadyPromise = new Promise<boolean>((resolve) => {
      const handler = () => {
        console.log('[Next.js] Received angular-components-ready event');
        if (areAllComponentsRegistered(componentTags)) {
          resolve(true);
        }
      };
      window.addEventListener('angular-components-ready', handler);
      
      // Clean up after timeout
      setTimeout(() => {
        window.removeEventListener('angular-components-ready', handler);
        resolve(false);
      }, 3000);
    });
    
    // Poll and wait for event
    const pollPromise = (async () => {
      while (registrationAttempts < maxRegistrationAttempts && !areAllComponentsRegistered(componentTags)) {
        await new Promise(resolve => setTimeout(resolve, 100));
        registrationAttempts++;
        
        // Check if Angular elements are ready
        if ((window as any).__ANGULAR_ELEMENTS_READY__) {
          console.log('[Next.js] Angular elements ready flag detected');
        }
      }
      return areAllComponentsRegistered(componentTags);
    })();
    
    // Wait for either event or polling to succeed
    await Promise.all([componentsReadyPromise, pollPromise]);
    
    // Check if all components are registered
    if (areAllComponentsRegistered(componentTags)) {
      console.log('[Next.js] ✓ All Angular components registered:', componentTags);
      return true;
    } else {
      const stillMissing = getMissingComponents(componentTags);
      console.warn('[Next.js] ⚠️ Some Angular components not found:', stillMissing);
      console.warn('[Next.js] Make sure Angular app is running on http://localhost:4200');
      console.warn('[Next.js] The Angular app needs to bootstrap to register custom elements');
      console.warn('[Next.js] Try visiting http://localhost:4200 first, then refresh this page');
    }
    
    return false;
  } catch (error) {
    console.error('[Next.js] ❌ Failed to load Angular components:', error);
    return false;
  }
}


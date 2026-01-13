import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { createApplication } from '@angular/platform-browser';
import { createAngularWebComponents } from './utils/web-components';

// Check if we're in Next.js context (no app-root element)
// If so, only register web components without bootstrapping the full app
const isNextJsContext = typeof document !== 'undefined' && !document.querySelector('app-root');

console.log('[Angular main.ts] Executing...');
console.log('[Angular main.ts] isNextJsContext:', isNextJsContext);
console.log('[Angular main.ts] document.location:', document.location?.href);
console.log('[Angular main.ts] has app-root:', !!document.querySelector('app-root'));

if (isNextJsContext) {
  // Next.js context: Only register web components, don't bootstrap the app
  console.log('[Angular] Next.js context detected: Registering web components only...');
  console.log('[Angular] Document:', document.location?.href);
  console.log('[Angular] Has app-root:', !!document.querySelector('app-root'));
  
  createApplication({
    providers: appConfig.providers || [],
  })
    .then((appRef) => {
      console.log('[Angular] Application created, getting injector...');
      const injector = appRef.injector;
      console.log('[Angular] Creating web components...');
      createAngularWebComponents(injector);
      
      // Wait a bit for the async registration to complete, then dispatch event
      setTimeout(() => {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('angular-web-components-ready'));
          (window as any).__ANGULAR_WEB_COMPONENTS_READY__ = true;
          console.log('[Angular] Event dispatched: angular-web-components-ready');
        }
      }, 500);
    })
    .catch((err) => {
      console.error('[Angular] ❌ Error registering web components:', err);
      console.error('[Angular] Error stack:', err.stack);
    });
} else {
  // Angular app context: Bootstrap the full application
  bootstrapApplication(App, appConfig)
    .then((appRef) => {
      console.log('✓ Angular App bootstrapped');
    })
    .catch((err) => {
      console.error('[Angular] Bootstrap error:', err);
      console.error('[Angular] Error stack:', err.stack);
    });
}

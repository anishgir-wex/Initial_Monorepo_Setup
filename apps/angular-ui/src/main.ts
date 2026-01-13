import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { loadReactComponents } from './utils/loadReactComponents';
import { createAngularWebComponents } from './angular-elements';

// Bootstrap the Angular application
bootstrapApplication(App, appConfig)
  .then(async (appRef) => {
    console.log('✓ Angular App bootstrapped');
    
    // Register Angular components as web components for use in React
    const injector = appRef.injector;
    createAngularWebComponents(injector);
    
    // Load React web components from Next.js (non-blocking)
    // Don't await - let it load in background while Angular renders
    loadReactComponents().catch((err) => {
      console.error('[Angular] Failed to load React components:', err);
    });
  })
  .catch((err) => {
    console.error('[Angular] Bootstrap error:', err);
    console.error('[Angular] Error stack:', err.stack);
  });

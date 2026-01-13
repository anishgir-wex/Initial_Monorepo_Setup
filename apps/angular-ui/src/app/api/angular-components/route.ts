import { NextResponse } from 'next/server';

/**
 * API endpoint that returns a script to register Angular components
 * This script can be loaded by React to register components in its page context
 * 
 * Note: This is a placeholder. In a real scenario, Angular components would need
 * to be bundled and loaded differently. For now, we'll provide instructions.
 */
export async function GET() {
  const script = `
(function() {
  'use strict';
  
  console.log('[Angular Components Script] Loading...');
  
  // Check if Angular components are already registered
  // Angular components should be registered when Angular app loads
  function checkAngularComponents() {
    const components = ['angular-button'];
    const registered = components.filter(tag => customElements.get(tag) !== undefined);
    
    if (registered.length === components.length) {
      console.log('[Angular Components Script] ✓ All Angular components registered:', registered);
      return true;
    } else {
      const missing = components.filter(tag => !customElements.get(tag));
      console.log('[Angular Components Script] Missing components:', missing);
      console.log('[Angular Components Script] Make sure Angular app is running on http://localhost:4200');
      return false;
    }
  }
  
  // Try immediately
  if (checkAngularComponents()) {
    return;
  }
  
  // Wait and retry
  let attempts = 0;
  const maxAttempts = 20;
  const interval = setInterval(() => {
    attempts++;
    if (checkAngularComponents() || attempts >= maxAttempts) {
      clearInterval(interval);
      if (attempts >= maxAttempts) {
        console.error('[Angular Components Script] Failed to find Angular components after waiting');
        console.error('[Angular Components Script] Visit http://localhost:4200 first, then refresh this page');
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
}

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


'use client';

import { useEffect, useState } from 'react';
import { loadAngularComponents } from '../utils/loadAngularComponents';

// TypeScript declaration for custom element
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'angular-button': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          label?: string;
          backgroundColor?: string;
          textColor?: string;
          padding?: string;
          border?: string;
          borderRadius?: string;
          buttonClass?: string;
        },
        HTMLElement
      >;
    }
  }
}

export default function Home() {
  const [angularComponentsReady, setAngularComponentsReady] = useState(false);

  useEffect(() => {
    // Ensure react-elements is registered when Next.js page loads
    // This makes it available for Angular to access
    if (typeof window !== 'undefined') {
      const { registerReactWebComponents } = require('../react-elements');
      registerReactWebComponents();
    }
    
    // Load Angular components
    loadAngularComponents()
      .then((success) => {
        setAngularComponentsReady(success);
        if (success) {
          // Listen for click events from Angular button
          const handleAngularButtonClick = (e: Event) => {
            console.log('Angular button clicked from React!', e);
            alert('Angular button clicked! This event was handled in React.');
          };
          
          // Wait a bit for the element to be in the DOM
          setTimeout(() => {
            const angularButton = document.querySelector('angular-button');
            if (angularButton) {
              angularButton.addEventListener('onClick', handleAngularButtonClick);
            }
          }, 500);
        }
      })
      .catch((err) => {
        console.error('[Next.js] Failed to load Angular components:', err);
      });
  }, []);

  return (
    <main style={{ padding: '2rem' }}>
      <h1>Next.js App</h1>
      <p>Welcome to the Next.js application.</p>
      
      <div style={{ marginTop: '2rem', padding: '1rem', border: '1px solid #28a745', borderRadius: '8px' }}>
        <h2>Angular Component in React</h2>
        <p>This Angular button component is rendered inside React as a Web Component:</p>
        
        {angularComponentsReady ? (
          // @ts-expect-error - Custom element angular-button
          <angular-button 
            label="Click Me from React!" 
            backgroundColor="#28a745"
            textColor="#ffffff"
            padding="12px 24px"
            borderRadius="6px">
          </angular-button>
        ) : (
          <div style={{ padding: '1rem', background: '#fff3cd', border: '1px solid #ffc107', borderRadius: '4px' }}>
            <p><strong>⚠️ Angular Component Not Ready</strong></p>
            <p>Make sure Angular app is running on http://localhost:4200</p>
          </div>
        )}
      </div>
    </main>
  );
}

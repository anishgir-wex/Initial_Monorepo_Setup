import { Component, CUSTOM_ELEMENTS_SCHEMA, AfterViewInit, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  imports: [CommonModule, RouterModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit, AfterViewInit {
  title = 'Angular UI';
  isReactComponentReady = false;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    // Check if React component is ready
    this.checkReactComponentReady();
    
    // Keep checking periodically
    const checkInterval = setInterval(() => {
      if (this.checkReactComponentReady()) {
        clearInterval(checkInterval);
      }
    }, 500);
    
    // Stop checking after 30 seconds
    setTimeout(() => {
      clearInterval(checkInterval);
    }, 30000);
  }

  checkReactComponentReady(): boolean {
    // Check if all required React components are registered
    // You can customize this list based on what components you need
    const requiredComponents = ['react-button'];
    const isReady = requiredComponents.every(tag => !!customElements.get(tag));
    
    if (isReady !== this.isReactComponentReady) {
      this.isReactComponentReady = isReady;
      console.log('[Angular App] React components ready:', isReady);
      if (isReady) {
        console.log('[Angular App] Registered components:', requiredComponents);
      }
      // Trigger change detection to re-render the template
      this.cdr.detectChanges();
    }
    return isReady;
  }

  ngAfterViewInit() {
    // Wait for the web component to be registered and the element to be rendered
    const attachEventListener = () => {
      const reactButton = document.querySelector('react-button');
      const isRegistered = !!customElements.get('react-button');
      
      if (reactButton && isRegistered) {
        // Remove any existing listener to avoid duplicates
        reactButton.removeEventListener('onClick', this.handleReactButtonClick);
        reactButton.addEventListener('onClick', () => {
          this.handleReactButtonClick();
        });
        console.log('[Angular App] ✓ Event listener attached to react-button');
        return true;
      }
      return false;
    };
    
    // Try immediately
    if (attachEventListener()) {
      return;
    }
    
    // If not found, use MutationObserver to watch for the element
    const observer = new MutationObserver(() => {
      if (attachEventListener()) {
        observer.disconnect();
      }
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
    
    // Also try periodically in case MutationObserver misses it
    let attempts = 0;
    const maxAttempts = 20;
    const interval = setInterval(() => {
      attempts++;
      if (attachEventListener() || attempts >= maxAttempts) {
        clearInterval(interval);
        observer.disconnect();
      }
    }, 500);
  }

  handleReactButtonClick() {
    console.log('React button clicked from Angular!');
    alert('React button clicked! This event was handled in Angular.');
  }
}

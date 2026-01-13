import { Component, Input, Output, EventEmitter, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-angular-button',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <button 
      [class]="buttonClass"
      [style.background-color]="backgroundColor"
      [style.color]="textColor"
      [style.padding]="padding"
      [style.border]="border"
      [style.border-radius]="borderRadius"
      [style.cursor]="'pointer'"
      (click)="handleClick()">
      {{ label }}
    </button>
  `,
  styles: [`
    button {
      font-size: 16px;
      transition: all 0.2s ease;
    }
    button:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }
    button:active {
      transform: translateY(0);
    }
  `]
})
export class AngularButtonComponent {
  @Input() label: string = 'Click Me';
  @Input() backgroundColor: string = '#007bff';
  @Input() textColor: string = '#ffffff';
  @Input() padding: string = '10px 20px';
  @Input() border: string = 'none';
  @Input() borderRadius: string = '4px';
  @Input() buttonClass: string = '';

  @Output() onClick = new EventEmitter<void>();

  handleClick() {
    this.onClick.emit();
    // Also dispatch a custom event for web component compatibility
    const event = new CustomEvent('onClick', { 
      bubbles: true,
      detail: { label: this.label }
    });
    if (typeof document !== 'undefined') {
      document.dispatchEvent(event);
    }
  }
}


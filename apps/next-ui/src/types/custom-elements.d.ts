/**
 * TypeScript declarations for custom elements
 * This allows TypeScript to recognize custom elements in JSX
 */

declare namespace JSX {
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
    'react-button': React.DetailedHTMLProps<
      React.HTMLAttributes<HTMLElement> & {
        label?: string;
      },
      HTMLElement
    >;
  }
}


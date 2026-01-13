# Component Library Workspace

This is an Nx monorepo containing a shared component library and applications.

## Structure

```
├── apps/
│   ├── angular-ui/      # Angular application (has its own package.json)
│   └── next-ui/          # Next.js application (has its own package.json)
└── packages/
    └── ui-components/   # Shared component library
        ├── src/
        │   ├── angular/  # Angular components
        │   ├── react/    # React/Next.js components
        │   └── shared/   # Shared types and utilities
```

## Getting Started

### Install Dependencies (Root)
```bash
npm install
```

### Run Apps

#### Angular UI
```bash
cd apps/angular-ui
./dev
# or from root: npx nx serve angular-ui
```

#### Next.js UI
```bash
cd apps/next-ui
npm run dev
# or from root: npx nx serve @org/next-ui
```

## Component Library

The `@org/ui-components` package contains:
- **React Components** (`@org/ui-components/react`) - For Next.js/React apps
- **Angular Components** (`@org/ui-components/angular`) - For Angular apps
- **Shared Types** (`@org/ui-components`) - Common types and utilities

## Usage

### In Next.js/React
```tsx
import { Button } from '@org/ui-components/react';

<Button label="Click Me" variant="primary" onClick={handleClick} />
```

### In Angular
```typescript
import { ButtonComponent } from '@org/ui-components/angular';

@Component({
  imports: [ButtonComponent],
  // ...
})
```

```html
<lib-button label="Click Me" variant="primary" (onClick)="handleClick()"></lib-button>
```

## Development

### Add New React Component
1. Create component in `packages/ui-components/src/react/[component-name]/`
2. Export from `packages/ui-components/src/react/index.ts`

### Add New Angular Component
1. Create component in `packages/ui-components/src/angular/[component-name]/`
2. Export from `packages/ui-components/src/angular/index.ts`

## Build

```bash
# From root
npx nx build angular-ui
npx nx build @org/next-ui
npx nx build ui-components

# Or from individual app folders
cd apps/angular-ui && npm run build
cd apps/next-ui && npm run build
```


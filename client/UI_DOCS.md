# Midnight-ID UI System

A comprehensive, production-ready UI system for the Midnight-ID project built with React, TypeScript, Tailwind CSS, and Framer Motion. Follows the Midnight Network design aesthetic with a dark theme and privacy-first approach.

## 🎨 Design System

### Color Palette
- **Primary Background:** Pure black (#000000)
- **Primary Accent:** Electric blue (#0066FF)
- **Secondary Accent:** Gold/Yellow (#FFD700)
- **Success:** Green (#00FF88)
- **Error:** Red (#FF3366)
- **Text:** White to gray gradients

### Typography
- **Font Family:** Inter, Space Grotesk, Outfit
- **Font Weights:** 300 (thin) to 800 (extrabold)
- **Responsive scaling** for mobile and desktop

## 📦 Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 🚀 Quick Start

```tsx
import React from 'react';
import { ToastProvider, Navigation, HeroSection } from './ui';

function App() {
  return (
    <ToastProvider>
      <Navigation
        onConnectWallet={() => console.log('Connect wallet')}
        walletConnected={false}
      />
      <HeroSection
        onGetStarted={() => console.log('Get started')}
        onLearnMore={() => console.log('Learn more')}
      />
    </ToastProvider>
  );
}

export default App;
```

## 📚 Components

### Core Components

#### Button
```tsx
import { Button } from './ui';

<Button variant="primary" size="large" onClick={() => {}}>
  Click Me
</Button>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'ghost' | 'danger'
- `size`: 'small' | 'medium' | 'large'
- `fullWidth`: boolean
- `loading`: boolean
- `icon`: ReactNode

#### Input
```tsx
import { Input } from './ui';

<Input
  label="Email"
  type="email"
  placeholder="Enter your email"
  error="Invalid email"
  fullWidth
/>
```

**Props:**
- `label`: string
- `error`: string
- `helperText`: string
- `icon`: ReactNode
- `iconPosition`: 'left' | 'right'

#### Card
```tsx
import { Card, CardHeader, CardContent, CardFooter } from './ui';

<Card variant="info" hoverable>
  <CardHeader title="Title" subtitle="Subtitle" />
  <CardContent>Content here</CardContent>
  <CardFooter>Footer actions</CardFooter>
</Card>
```

**Variants:**
- `default`: Standard card
- `info`: Blue tinted
- `success`: Green tinted
- `warning`: Yellow tinted
- `error`: Red tinted

#### Badge
```tsx
import { Badge, StatusBadge } from './ui';

<Badge variant="success" size="medium">Active</Badge>
<StatusBadge status="processing" label="Processing" />
```

#### Modal
```tsx
import { Modal } from './ui';

<Modal
  isOpen={open}
  onClose={() => setOpen(false)}
  title="Modal Title"
  size="medium"
>
  Modal content
</Modal>
```

#### Loading Components
```tsx
import { 
  Spinner, 
  LoadingOverlay, 
  Skeleton, 
  ProgressSpinner 
} from './ui';

// Spinner
<Spinner size="large" color="blue" />

// Loading Overlay
<LoadingOverlay message="Loading..." submessage="Please wait" />

// Skeleton Loader
<Skeleton width="200px" height="20px" count={3} />

// Progress Spinner
<ProgressSpinner progress={75}>
  <span>75%</span>
</ProgressSpinner>
```

#### Toast Notifications
```tsx
import { useToast, useSuccessToast, useErrorToast } from './ui';

function Component() {
  const successToast = useSuccessToast();
  const errorToast = useErrorToast();
  
  const handleClick = () => {
    successToast('Success!', 'Operation completed successfully');
    // or
    errorToast('Error!', 'Something went wrong');
  };
}
```

#### File Upload
```tsx
import { FileUpload } from './ui';

<FileUpload
  onFileSelect={(file) => console.log(file)}
  accept=".xml"
  maxSize={5 * 1024 * 1024}
  label="Upload File"
/>
```

### Layout Components

#### Navigation
```tsx
import { Navigation } from './ui';

<Navigation
  onConnectWallet={() => {}}
  walletConnected={true}
  walletAddress="0x742d35..."
/>
```

#### Hero Section
```tsx
import { HeroSection } from './ui';

<HeroSection
  onGetStarted={() => {}}
  onLearnMore={() => {}}
/>
```

## 📄 Page Templates

### Wallet Connect Page
```tsx
import { WalletConnectPage } from './ui';

<WalletConnectPage
  onConnect={(walletId) => console.log('Connected:', walletId)}
  onSkip={() => console.log('Skipped')}
/>
```

### Aadhaar Upload Page
```tsx
import { AadhaarUploadPage } from './ui';

<AadhaarUploadPage
  onFileValidated={(file) => console.log('Validated:', file)}
  onBack={() => console.log('Go back')}
/>
```

### Proof Generation Page
```tsx
import { ProofGenerationPage } from './ui';

<ProofGenerationPage
  onGenerateProof={(config) => console.log('Generate:', config)}
  onBack={() => console.log('Go back')}
/>
```

### Verification Success Page
```tsx
import { VerificationSuccessPage } from './ui';

<VerificationSuccessPage
  result={{
    type: 'age',
    timestamp: new Date().toISOString(),
    transactionId: '0x...',
  }}
  onGenerateAnother={() => {}}
  onViewDashboard={() => {}}
/>
```

### Dashboard Page
```tsx
import { DashboardPage } from './ui';

<DashboardPage
  userDID="did:midnight:12345"
  stats={{
    proofsGenerated: 12,
    lastVerification: '2024-02-14',
    successRate: 95,
  }}
  history={[]}
  onGenerateNewProof={() => {}}
  onViewDetails={(id) => console.log('View:', id)}
/>
```

## 🎬 Animations

All components use Framer Motion for smooth animations. Pre-built animation variants are available:

```tsx
import { 
  fadeIn, 
  fadeInUp, 
  scaleIn, 
  slideInFromRight,
  staggerContainer,
  buttonVariants,
  cardVariants 
} from './ui';

<motion.div
  variants={fadeInUp}
  initial="hidden"
  animate="visible"
>
  Content
</motion.div>
```

## 🎨 Theme Customization

Access theme tokens:

```tsx
import { theme } from './ui';

console.log(theme.colors.accent.blue.primary); // #0066FF
console.log(theme.spacing[4]); // 16px
console.log(theme.typography.fontSize.h1); // 48px
```

## 📱 Responsive Design

All components are responsive with breakpoints:
- **Mobile:** < 768px
- **Tablet:** 768px - 1279px
- **Desktop:** 1280px+

## ♿ Accessibility

- WCAG AA compliant color contrast
- Keyboard navigation support
- Screen reader friendly
- Focus indicators on all interactive elements
- ARIA labels where appropriate

## 🎭 Custom Styles

Use Tailwind utility classes or custom CSS:

```tsx
<Button className="shadow-glow-blue hover:scale-105">
  Custom Styled Button
</Button>
```

## 🔧 Configuration Files

### Tailwind Config (`tailwind.config.js`)
Fully configured with design system tokens

### Vite Config (`vite.config.ts`)
Development server on port 3000 with path aliases

### PostCSS Config (`postcss.config.js`)
Tailwind and Autoprefixer integration

## 📁 Project Structure

```
client/
├── src/
│   ├── ui/
│   │   ├── theme/
│   │   │   └── tokens.ts           # Design tokens
│   │   ├── animations/
│   │   │   └── variants.ts         # Animation presets
│   │   ├── components/
│   │   │   ├── Button/
│   │   │   ├── Input/
│   │   │   ├── Card/
│   │   │   ├── Badge/
│   │   │   ├── Modal/
│   │   │   ├── Loading/
│   │   │   ├── Toast/
│   │   │   ├── FileUpload/
│   │   │   ├── Navigation/
│   │   │   └── Hero/
│   │   ├── pages/
│   │   │   ├── WalletConnectPage.tsx
│   │   │   ├── AadhaarUploadPage.tsx
│   │   │   ├── ProofGenerationPage.tsx
│   │   │   ├── VerificationSuccessPage.tsx
│   │   │   └── DashboardPage.tsx
│   │   └── index.ts                # Exports
│   ├── App.tsx                     # Example app
│   ├── main.tsx                    # Entry point
│   └── index.css                   # Global styles
├── index.html
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.ts
```

## 🚀 Features

✅ **Complete Component Library** - All UI components you need  
✅ **Dark Theme** - Midnight Network aesthetic  
✅ **Responsive** - Mobile-first design  
✅ **Accessible** - WCAG AA compliant  
✅ **Animated** - Smooth Framer Motion animations  
✅ **Type-Safe** - Full TypeScript support  
✅ **Customizable** - Tailwind CSS utilities  
✅ **Production-Ready** - Optimized builds  

## 📝 Best Practices

1. **Always wrap app in ToastProvider** for notifications
2. **Use semantic HTML** for accessibility
3. **Leverage motion variants** for consistent animations
4. **Follow naming conventions** from design system
5. **Test on multiple screen sizes**

## 🐛 Troubleshooting

### Styles not applying
Ensure `index.css` is imported in your entry point:
```tsx
import './index.css';
```

### Animations not working
Install Framer Motion:
```bash
npm install framer-motion
```

### TypeScript errors
Update TypeScript config to include `.tsx` files:
```json
{
  "include": ["src/**/*"]
}
```

## 📄 License

MIT

## 🤝 Contributing

Contributions welcome! Please follow the existing component patterns and maintain accessibility standards.

---

Built with ❤️ for privacy-preserving identity verification on Midnight Network.

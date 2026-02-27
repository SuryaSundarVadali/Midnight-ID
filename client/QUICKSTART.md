# 🚀 Quick Start Guide - Midnight-ID UI

Get up and running with the Midnight-ID UI system in 5 minutes!

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Installation

```bash
# Navigate to client directory
cd client

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit http://localhost:3000 to see the app!

## 📖 Your First Component

Create a new page in `src/MyFirstPage.tsx`:

```tsx
import React from 'react';
import { Navigation, Card, Button, useSuccessToast } from './ui';

function MyFirstPage() {
  const successToast = useSuccessToast();

  return (
    <div className="min-h-screen bg-background-primary">
      <Navigation walletConnected={false} />
      
      <div className="container mx-auto p-8 pt-28">
        <Card hoverable>
          <h1 className="text-h2 font-bold text-text-primary mb-4">
            My First Midnight-ID Page
          </h1>
          <p className="text-body text-text-secondary mb-6">
            This is a simple page using the Midnight-ID UI components.
          </p>
          <Button 
            variant="primary" 
            onClick={() => successToast('Hello!', 'Welcome to Midnight-ID')}
          >
            Click Me
          </Button>
        </Card>
      </div>
    </div>
  );
}

export default MyFirstPage;
```

Update `src/App.tsx`:

```tsx
import { ToastProvider } from './ui';
import MyFirstPage from './MyFirstPage';

function App() {
  return (
    <ToastProvider>
      <MyFirstPage />
    </ToastProvider>
  );
}

export default App;
```

## 🎨 Common Patterns

### 1. Creating a Form

```tsx
import { Input, Button, Card } from './ui';
import { useState } from 'react';

function MyForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  });

  return (
    <Card>
      <Input
        label="Name"
        value={formData.name}
        onChange={(e) => setFormData({...formData, name: e.target.value})}
        fullWidth
      />
      <Input
        label="Email"
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({...formData, email: e.target.value})}
        fullWidth
      />
      <Button variant="primary" fullWidth>Submit</Button>
    </Card>
  );
}
```

### 2. Loading States

```tsx
import { Button, LoadingOverlay } from './ui';
import { useState } from 'react';

function MyComponent() {
  const [loading, setLoading] = useState(false);

  const handleAction = async () => {
    setLoading(true);
    await someAsyncOperation();
    setLoading(false);
  };

  return (
    <>
      {loading ? (
        <LoadingOverlay message="Processing..." />
      ) : (
        <Button onClick={handleAction}>Start Action</Button>
      )}
    </>
  );
}
```

### 3. Modal Dialogs

```tsx
import { Modal, Button } from './ui';
import { useState } from 'react';

function MyComponent() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open Modal</Button>
      
      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Confirm Action"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setOpen(false)}>
              Confirm
            </Button>
          </>
        }
      >
        Are you sure you want to proceed?
      </Modal>
    </>
  );
}
```

### 4. File Upload

```tsx
import { FileUpload, useSuccessToast } from './ui';

function MyUploadComponent() {
  const successToast = useSuccessToast();

  const handleFileSelect = (file: File) => {
    console.log('Selected file:', file);
    successToast('File Selected', file.name);
    // Process file...
  };

  return (
    <FileUpload
      onFileSelect={handleFileSelect}
      accept=".xml,.pdf"
      maxSize={5 * 1024 * 1024}
      label="Upload Document"
    />
  );
}
```

## 🎯 Available Components

Quick reference:

```tsx
// Layout
<Navigation />
<HeroSection />

// Forms
<Input />
<FileUpload />
<Button />

// Display
<Card />
<Badge />
<StatusBadge />

// Feedback
<Modal />
<Toast via useSuccessToast() />
<Spinner />
<LoadingOverlay />
<Skeleton />
<ProgressSpinner />
```

## 🎨 Styling Tips

### Use Tailwind Classes

```tsx
<div className="p-4 rounded-lg bg-background-card border border-border-primary">
  Content
</div>
```

### Access Theme Colors

```tsx
<div style={{ backgroundColor: 'var(--color-blue-primary)' }}>
  Content
</div>
```

### Custom Animations

```tsx
import { motion } from 'framer-motion';
import { fadeInUp } from './ui';

<motion.div variants={fadeInUp} initial="hidden" animate="visible">
  Animated content
</motion.div>
```

## 📱 Responsive Design

The system is mobile-first. Components automatically adapt:

- **Mobile:** < 768px
- **Tablet:** 768px - 1279px
- **Desktop:** 1280px+

Use Tailwind responsive prefixes:

```tsx
<div className="text-h3 md:text-h2 lg:text-h1">
  Responsive heading
</div>
```

## 🎭 Animation Examples

```tsx
import { motion } from 'framer-motion';

// Fade in
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.3 }}
>
  Content
</motion.div>

// Slide in
<motion.div
  initial={{ x: -100 }}
  animate={{ x: 0 }}
  transition={{ duration: 0.3 }}
>
  Content
</motion.div>

// Scale in
<motion.div
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
>
  Interactive content
</motion.div>
```

## 🔍 Testing Your Changes

```bash
# Lint code
npm run lint

# Format code
npm run format

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📚 Next Steps

1. **Explore the Component Showcase**
   - Update App.tsx to render ComponentShowcase
   - See all components in action

2. **Read the Full Documentation**
   - Check UI_DOCS.md for detailed API reference
   - See IMPLEMENTATION_SUMMARY.md for complete overview

3. **Start Building**
   - Copy example page templates
   - Customize for your needs
   - Connect to your backend

## 🆘 Common Issues

### Styles not applying?
Make sure `index.css` is imported in `main.tsx`:
```tsx
import './index.css';
```

### Animations not working?
Check that framer-motion is installed:
```bash
npm install framer-motion
```

### TypeScript errors?
Ensure all dependencies are installed:
```bash
npm install
```

## 🎉 You're Ready!

You now have everything you need to build beautiful, privacy-preserving UIs for Midnight-ID!

**Happy coding! 🚀**

---

## 📞 Need Help?

- Component API: Check UI_DOCS.md
- Examples: See ComponentShowcase.tsx
- Design System: Review tokens.ts

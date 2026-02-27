import React, { useState } from 'react';
import {
  Button,
  Input,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Badge,
  StatusBadge,
  Modal,
  Spinner,
  LoadingOverlay,
  Skeleton,
  SkeletonCard,
  ProgressSpinner,
  FileUpload,
  useSuccessToast,
  useErrorToast,
  useWarningToast,
  useInfoToast,
} from '../../ui';

/**
 * Component Showcase Page
 * Demonstrates all available UI components
 */
const ComponentShowcase: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  const successToast = useSuccessToast();
  const errorToast = useErrorToast();
  const warningToast = useWarningToast();
  const infoToast = useInfoToast();

  return (
    <div className="min-h-screen bg-background-primary p-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-h1 font-extrabold text-text-primary mb-4">
            Midnight-ID Component Showcase
          </h1>
          <p className="text-body text-text-secondary">
            Explore all available UI components in the design system
          </p>
        </div>

        {/* Buttons */}
        <section>
          <h2 className="text-h3 font-bold text-text-primary mb-6">Buttons</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-small text-text-secondary mb-2">Primary</p>
              <Button variant="primary" fullWidth>Primary Button</Button>
            </div>
            <div>
              <p className="text-small text-text-secondary mb-2">Secondary</p>
              <Button variant="secondary" fullWidth>Secondary Button</Button>
            </div>
            <div>
              <p className="text-small text-text-secondary mb-2">Ghost</p>
              <Button variant="ghost" fullWidth>Ghost Button</Button>
            </div>
            <div>
              <p className="text-small text-text-secondary mb-2">Danger</p>
              <Button variant="danger" fullWidth>Danger Button</Button>
            </div>
          </div>

          <div className="mt-4 flex gap-4">
            <Button variant="primary" size="small">Small</Button>
            <Button variant="primary" size="medium">Medium</Button>
            <Button variant="primary" size="large">Large</Button>
            <Button variant="primary" loading>Loading</Button>
            <Button variant="primary" disabled>Disabled</Button>
          </div>
        </section>

        {/* Inputs */}
        <section>
          <h2 className="text-h3 font-bold text-text-primary mb-6">Inputs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Standard Input"
              placeholder="Enter text..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              fullWidth
            />
            <Input
              label="Input with Error"
              placeholder="Enter text..."
              error="This field is required"
              fullWidth
            />
            <Input
              label="Input with Helper Text"
              placeholder="Enter text..."
              helperText="This is helper text"
              fullWidth
            />
            <Input
              label="Disabled Input"
              placeholder="Disabled..."
              disabled
              fullWidth
            />
          </div>
        </section>

        {/* Cards */}
        <section>
          <h2 className="text-h3 font-bold text-text-primary mb-6">Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card variant="default" hoverable>
              <CardHeader title="Default Card" subtitle="This is a subtitle" />
              <CardContent>
                Standard card with default styling. Hovers for effect.
              </CardContent>
              <CardFooter>
                <Button variant="primary" size="small">Action</Button>
              </CardFooter>
            </Card>

            <Card variant="info">
              <CardHeader title="Info Card" />
              <CardContent>
                Information card with blue tint background.
              </CardContent>
            </Card>

            <Card variant="success">
              <CardHeader title="Success Card" />
              <CardContent>
                Success card with green tint background.
              </CardContent>
            </Card>

            <Card variant="warning">
              <CardHeader title="Warning Card" />
              <CardContent>
                Warning card with yellow tint background.
              </CardContent>
            </Card>

            <Card variant="error">
              <CardHeader title="Error Card" />
              <CardContent>
                Error card with red tint background.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Badges */}
        <section>
          <h2 className="text-h3 font-bold text-text-primary mb-6">Badges</h2>
          <div className="flex flex-wrap gap-4">
            <Badge variant="success">Success</Badge>
            <Badge variant="pending">Pending</Badge>
            <Badge variant="failed">Failed</Badge>
            <Badge variant="processing" pulse>Processing</Badge>
            <Badge variant="info">Info</Badge>
            <Badge variant="warning">Warning</Badge>
          </div>

          <div className="mt-4 flex flex-wrap gap-4">
            <StatusBadge status="success" size="small" />
            <StatusBadge status="pending" size="medium" />
            <StatusBadge status="failed" size="large" />
            <StatusBadge status="processing" />
          </div>
        </section>

        {/* Loading States */}
        <section>
          <h2 className="text-h3 font-bold text-text-primary mb-6">Loading States</h2>
          
          <div className="space-y-8">
            {/* Spinners */}
            <div>
              <h3 className="text-h6 font-bold text-text-primary mb-4">Spinners</h3>
              <div className="flex items-center gap-8">
                <div>
                  <p className="text-small text-text-secondary mb-2">Small</p>
                  <Spinner size="small" />
                </div>
                <div>
                  <p className="text-small text-text-secondary mb-2">Medium</p>
                  <Spinner size="medium" />
                </div>
                <div>
                  <p className="text-small text-text-secondary mb-2">Large</p>
                  <Spinner size="large" />
                </div>
              </div>
            </div>

            {/* Skeleton Loaders */}
            <div>
              <h3 className="text-h6 font-bold text-text-primary mb-4">Skeleton Loaders</h3>
              <div className="space-y-4">
                <Skeleton height="20px" width="300px" />
                <Skeleton height="100px" width="100%" />
                <SkeletonCard />
              </div>
            </div>

            {/* Progress Spinner */}
            <div>
              <h3 className="text-h6 font-bold text-text-primary mb-4">Progress Spinner</h3>
              <ProgressSpinner progress={75} size={120}>
                <div className="text-center">
                  <p className="text-h5 font-bold text-text-primary">75%</p>
                  <p className="text-micro text-text-secondary">Complete</p>
                </div>
              </ProgressSpinner>
            </div>
          </div>
        </section>

        {/* File Upload */}
        <section>
          <h2 className="text-h3 font-bold text-text-primary mb-6">File Upload</h2>
          <Card>
            <FileUpload
              onFileSelect={(file) => {
                setSelectedFile(file);
                successToast('File Selected', `Selected: ${file.name}`);
              }}
              accept=".xml,.pdf"
              maxSize={10 * 1024 * 1024}
              label="Upload Document"
              helperText="Supports XML and PDF files up to 10MB"
            />
          </Card>
        </section>

        {/* Modals */}
        <section>
          <h2 className="text-h3 font-bold text-text-primary mb-6">Modals</h2>
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            Open Modal
          </Button>

          <Modal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            title="Example Modal"
            subtitle="This is a modal subtitle"
            footer={
              <div className="flex gap-4 justify-end">
                <Button variant="ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={() => setModalOpen(false)}>
                  Confirm
                </Button>
              </div>
            }
          >
            <p className="text-body text-text-secondary">
              This is the modal content. You can put any content here including
              forms, images, or other components.
            </p>
          </Modal>
        </section>

        {/* Toast Notifications */}
        <section>
          <h2 className="text-h3 font-bold text-text-primary mb-6">Toast Notifications</h2>
          <div className="flex flex-wrap gap-4">
            <Button
              variant="primary"
              onClick={() => successToast('Success!', 'Operation completed successfully')}
            >
              Success Toast
            </Button>
            <Button
              variant="primary"
              onClick={() => errorToast('Error!', 'Something went wrong')}
            >
              Error Toast
            </Button>
            <Button
              variant="primary"
              onClick={() => warningToast('Warning!', 'Please be careful')}
            >
              Warning Toast
            </Button>
            <Button
              variant="primary"
              onClick={() => infoToast('Info', 'Here is some information')}
            >
              Info Toast
            </Button>
          </div>
        </section>

        {/* Color Palette */}
        <section>
          <h2 className="text-h3 font-bold text-text-primary mb-6">Color Palette</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <ColorSwatch name="Blue Primary" color="#0066FF" />
            <ColorSwatch name="Yellow" color="#FFD700" />
            <ColorSwatch name="Success" color="#00FF88" />
            <ColorSwatch name="Error" color="#FF3366" />
            <ColorSwatch name="Background" color="#000000" />
            <ColorSwatch name="Card" color="#1A1A1A" />
          </div>
        </section>

        {/* Typography */}
        <section>
          <h2 className="text-h3 font-bold text-text-primary mb-6">Typography</h2>
          <div className="space-y-4">
            <div>
              <p className="text-hero font-bold text-text-primary">Hero Text</p>
              <p className="text-small text-text-secondary">64px / Bold</p>
            </div>
            <div>
              <p className="text-h1 font-bold text-text-primary">Heading 1</p>
              <p className="text-small text-text-secondary">48px / Bold</p>
            </div>
            <div>
              <p className="text-h2 font-bold text-text-primary">Heading 2</p>
              <p className="text-small text-text-secondary">40px / Bold</p>
            </div>
            <div>
              <p className="text-h3 font-bold text-text-primary">Heading 3</p>
              <p className="text-small text-text-secondary">32px / Bold</p>
            </div>
            <div>
              <p className="text-body text-text-primary">Body Text</p>
              <p className="text-small text-text-secondary">16px / Regular</p>
            </div>
            <div>
              <p className="text-small text-text-secondary">Small Text</p>
              <p className="text-micro text-text-muted">14px / Regular</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

// Helper component for color swatches
interface ColorSwatchProps {
  name: string;
  color: string;
}

const ColorSwatch: React.FC<ColorSwatchProps> = ({ name, color }) => {
  return (
    <div>
      <div
        className="w-full h-20 rounded-lg mb-2 border border-border-primary"
        style={{ backgroundColor: color }}
      />
      <p className="text-small font-medium text-text-primary">{name}</p>
      <p className="text-micro text-text-secondary font-mono">{color}</p>
    </div>
  );
};

export default ComponentShowcase;

// Theme
export { default as theme } from './theme/tokens';

// Animations
export * from './animations/variants';

// Components
export { default as Button } from './components/Button/Button';
export type { ButtonProps } from './components/Button/Button';

export { default as Input } from './components/Input/Input';
export type { InputProps } from './components/Input/Input';

export { default as Card, CardHeader, CardContent, CardFooter } from './components/Card/Card';
export type { CardProps, CardHeaderProps, CardContentProps, CardFooterProps } from './components/Card/Card';

export { default as Badge, StatusBadge } from './components/Badge/Badge';
export type { BadgeProps, StatusBadgeProps } from './components/Badge/Badge';

export { default as Modal } from './components/Modal/Modal';
export type { ModalProps } from './components/Modal/Modal';

export { default as ConnectWalletModal } from './components/ConnectWalletModal/ConnectWalletModal';
export type { ConnectWalletModalProps } from './components/ConnectWalletModal/ConnectWalletModal';

export { default as Spinner, LoadingOverlay, Skeleton, SkeletonCard, SkeletonTable, ProgressSpinner } from './components/Loading/Loading';
export type { SpinnerProps, LoadingOverlayProps, SkeletonProps, ProgressSpinnerProps } from './components/Loading/Loading';

export { ToastProvider, useToast, useSuccessToast, useErrorToast, useWarningToast, useInfoToast } from './components/Toast/Toast';

export { default as FileUpload } from './components/FileUpload/FileUpload';
export type { FileUploadProps } from './components/FileUpload/FileUpload';

export { default as Navigation } from './components/Navigation/Navigation';

export { default as HeroSection } from './components/Hero/HeroSection';

// Pages
export { default as WalletConnectPage } from './pages/WalletConnectPage';
export { default as AadhaarUploadPage } from './pages/AadhaarUploadPage';
export { default as ProofGenerationPage } from './pages/ProofGenerationPage';
export { default as VerificationSuccessPage } from './pages/VerificationSuccessPage';
export { default as DashboardPage } from './pages/DashboardPage';
export { default as ComponentShowcase } from './pages/ComponentShowcase';

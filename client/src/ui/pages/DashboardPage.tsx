import React from 'react';
import { motion } from 'framer-motion';
import Card, { CardHeader, CardContent } from '../components/Card/Card';
import Button from '../components/Button/Button';
import Badge, { StatusBadge } from '../components/Badge/Badge';
import { staggerContainer, staggerItem } from '../animations/variants';

interface VerificationHistory {
  id: string;
  type: string;
  status: 'success' | 'pending' | 'failed';
  date: string;
  verifierAddress?: string;
  transactionId: string;
}

interface DashboardStats {
  proofsGenerated: number;
  lastVerification: string | null;
  successRate: number;
}

interface DashboardPageProps {
  userDID?: string;
  stats: DashboardStats;
  history: VerificationHistory[];
  onGenerateNewProof: () => void;
  onViewDetails: (id: string) => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({
  userDID,
  stats,
  history,
  onGenerateNewProof,
  onViewDetails,
}) => {
  const formatDate = (isoDate: string) => {
    const date = new Date(isoDate);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Sidebar */}
      <aside className="fixed left-0 top-20 bottom-0 w-64 bg-background-card border-r border-border-primary p-6 hidden lg:block">
        <nav className="space-y-2">
          {[
            { name: 'Dashboard', icon: '📊', active: true },
            { name: 'Generate Proof', icon: '⚡', active: false },
            { name: 'History', icon: '📜', active: false },
            { name: 'Settings', icon: '⚙️', active: false },
            { name: 'Help', icon: '❓', active: false },
          ].map((item) => (
            <button
              key={item.name}
              className={`
                w-full flex items-center space-x-3 px-4 py-3 rounded-lg
                transition-all duration-200 text-left
                ${
                  item.active
                    ? 'bg-blue-primary text-text-primary'
                    : 'text-text-secondary hover:bg-background-input hover:text-text-primary'
                }
              `}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.name}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 p-6 pt-28">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="max-w-7xl mx-auto"
        >
          {/* Welcome Section */}
          <motion.div variants={staggerItem} className="mb-8">
            <h1 className="text-h2 font-bold text-text-primary mb-2">
              Welcome back! 👋
            </h1>
            {userDID && (
              <p className="text-body text-text-secondary font-mono">
                DID: {userDID}
              </p>
            )}
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            variants={staggerItem}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          >
            <StatCard
              label="Proofs Generated"
              value={stats.proofsGenerated.toString()}
              icon="📝"
              trend="+12%"
            />
            <StatCard
              label="Last Verification"
              value={stats.lastVerification ? formatDate(stats.lastVerification) : 'Never'}
              icon="🕒"
            />
            <StatCard
              label="Success Rate"
              value={`${stats.successRate}%`}
              icon="✅"
              trend="+5%"
              isPercentage
            />
          </motion.div>

          {/* Quick Actions */}
          <motion.div variants={staggerItem} className="mb-8">
            <Card>
              <CardHeader
                title="Quick Actions"
                subtitle="Generate a new proof or manage your identity"
              />
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <QuickActionButton
                    icon="⚡"
                    label="Generate Proof"
                    onClick={onGenerateNewProof}
                    primary
                  />
                  <QuickActionButton
                    icon="📤"
                    label="Upload New XML"
                    onClick={() => {}}
                  />
                  <QuickActionButton
                    icon="🔍"
                    label="Verify Proof"
                    onClick={() => {}}
                  />
                  <QuickActionButton
                    icon="📚"
                    label="View Docs"
                    onClick={() => {}}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Verifications */}
          <motion.div variants={staggerItem}>
            <Card>
              <CardHeader
                title="Recent Verifications"
                subtitle="Your verification history"
                action={
                  <Button variant="ghost" size="small">
                    View All
                  </Button>
                }
              />
              <CardContent className="!p-0">
                {history.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-h6 font-bold text-text-primary mb-2">
                      No verifications yet
                    </h3>
                    <p className="text-body text-text-secondary mb-6">
                      Generate your first zero-knowledge proof to get started
                    </p>
                    <Button variant="primary" onClick={onGenerateNewProof}>
                      Generate Proof
                    </Button>
                  </div>
                ) : (
                  <div className="divide-y divide-border-primary">
                    {history.map((item, index) => (
                      <HistoryRow
                        key={item.id}
                        item={item}
                        onViewDetails={onViewDetails}
                        delay={index * 0.05}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </main>

      {/* Floating Action Button (Mobile) */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={onGenerateNewProof}
        className="fixed bottom-6 right-6 lg:hidden w-14 h-14 bg-blue-primary text-text-primary rounded-full shadow-glow flex items-center justify-center text-2xl z-50"
      >
        ⚡
      </motion.button>
    </div>
  );
};

// Stat Card Component
interface StatCardProps {
  label: string;
  value: string;
  icon: string;
  trend?: string;
  isPercentage?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, trend, isPercentage }) => {
  return (
    <Card hoverable>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-small text-text-secondary uppercase tracking-wide mb-2">
            {label}
          </p>
          <p className="text-h3 font-bold text-text-primary mb-2">
            {value}
          </p>
          {trend && (
            <div className="flex items-center space-x-1">
              <svg className="w-4 h-4 text-success" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
              </svg>
              <span className="text-small text-success">{trend}</span>
            </div>
          )}
        </div>
        <div className="text-4xl opacity-20">{icon}</div>
      </div>
    </Card>
  );
};

// Quick Action Button
interface QuickActionButtonProps {
  icon: string;
  label: string;
  onClick: () => void;
  primary?: boolean;
}

const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  icon,
  label,
  onClick,
  primary,
}) => {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`
        p-4 rounded-lg border-2 transition-all duration-200 text-center
        ${
          primary
            ? 'border-blue-primary bg-info-bg hover:bg-blue-primary/10'
            : 'border-border-primary bg-background-input hover:border-blue-primary/50'
        }
      `}
    >
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-small font-medium text-text-primary">{label}</p>
    </motion.button>
  );
};

// History Row Component
interface HistoryRowProps {
  item: VerificationHistory;
  onViewDetails: (id: string) => void;
  delay: number;
}

const HistoryRow: React.FC<HistoryRowProps> = ({ item, onViewDetails, delay }) => {
  const formatDate = (isoDate: string) => {
    return new Date(isoDate).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="p-4 hover:bg-background-input transition-colors duration-200 cursor-pointer"
      onClick={() => onViewDetails(item.id)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 flex-1">
          <div className="text-2xl">
            {item.type === 'age' && '📅'}
            {item.type === 'citizenship' && '🏳️'}
            {item.type === 'gender' && '👤'}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <p className="text-body font-medium text-text-primary capitalize">
                {item.type} Verification
              </p>
              <StatusBadge status={item.status} size="small" />
            </div>
            <div className="flex items-center space-x-4 text-small text-text-secondary">
              <span>{formatDate(item.date)}</span>
              {item.verifierAddress && (
                <span className="font-mono">{truncateAddress(item.verifierAddress)}</span>
              )}
            </div>
          </div>
        </div>
        
        <button className="text-text-muted hover:text-text-primary transition-colors duration-200">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </motion.div>
  );
};

export default DashboardPage;

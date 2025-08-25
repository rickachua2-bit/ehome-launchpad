import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRentToOwn } from '@/hooks/useRentToOwn';
import { usePayToOwn } from '@/hooks/usePayToOwn';
import { useCustomAuth } from '@/hooks/useCustomAuth';

// Import new modular components
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { StatsGrid } from '@/components/dashboard/StatsGrid';
import { PropertiesGrid } from '@/components/dashboard/PropertiesGrid';
import { RightSidebar } from '@/components/dashboard/RightSidebar';
import { ExpandableSections } from '@/components/dashboard/ExpandableSections';

export const DeveloperDashboard = () => {
  const { user } = useCustomAuth();
  const navigate = useNavigate();
  const { contracts: rentContracts, loading: rentLoading, formatCurrency } = useRentToOwn();
  const { contracts: payContracts, loading: payLoading } = usePayToOwn();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [contractTypeFilter, setContractTypeFilter] = useState('all');

  // Combine all contracts with type information
  const allContracts = useMemo(() => [
    ...rentContracts.map(c => ({ ...c, contract_type: 'rent-to-own' as const })),
    ...payContracts.map(c => ({ ...c, contract_type: 'pay-to-own' as const }))
  ], [rentContracts, payContracts]);

  // Filter contracts based on search and filters
  const filteredContracts = useMemo(() => {
    return allContracts.filter(contract => {
      const matchesSearch = contract.properties?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           contract.properties?.location?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || contract.status === statusFilter;
      const matchesType = contractTypeFilter === 'all' || contract.contract_type === contractTypeFilter;
      
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [allContracts, searchTerm, statusFilter, contractTypeFilter]);

  // Calculate portfolio metrics
  const portfolioMetrics = useMemo(() => {
    const totalContracts = allContracts.length;
    const totalValue = allContracts.reduce((sum, contract) => sum + contract.property_value, 0);
    const totalEarningsBeforeCommission = allContracts.reduce((sum, contract) => sum + (contract.total_paid || 0), 0);
    const platformCommissionRate = 0.05; // 5% platform commission
    const totalEarnings = totalEarningsBeforeCommission * (1 - platformCommissionRate);
    const pendingEscrow = allContracts
      .filter(c => c.status === 'active')
      .reduce((sum, contract) => sum + (contract.total_paid || 0), 0) * platformCommissionRate;
    
    const activeContracts = allContracts.filter(c => c.status === 'active');
    const completedContracts = allContracts.filter(c => c.status === 'completed');
    const overdueContracts = allContracts.filter(c => {
      if (c.status !== 'active') return false;
      const dueDate = new Date(c.next_payment_due);
      return dueDate < new Date();
    });

    return {
      totalContracts,
      totalValue,
      totalEarnings,
      pendingEscrow,
      activeContracts: activeContracts.length,
      completedContracts: completedContracts.length,
      overdueContracts: overdueContracts.length,
      onTimePaymentRate: activeContracts.length > 0 
        ? ((activeContracts.length - overdueContracts.length) / activeContracts.length) * 100
        : 100
    };
  }, [allContracts]);

  // Transform contracts for PropertiesGrid component
  const contractsAsProperties = filteredContracts.map(contract => ({
    id: contract.id,
    title: contract.properties?.title || 'Property Contract',
    price: contract.property_value,
    availability: contract.status,
    location: contract.properties?.location
  }));

  // Mock data for demo purposes
  const mockInspections = [
    {
      id: '1',
      propertyTitle: 'Contract #001 - Lekki Gardens',
      clientName: 'Property Buyer',
      date: '2024-08-30',
      time: '11:00 AM',
      location: 'Lekki Phase 1',
      status: 'confirmed' as const
    }
  ];

  const mockNotifications = [
    {
      id: '1',
      title: 'Payment Received',
      message: 'Monthly payment received for Contract #001',
      time: '1 hour ago',
      type: 'success' as const
    },
    {
      id: '2',
      title: 'Contract Update Required',
      message: 'Please review and update contract terms',
      time: '2 days ago',
      type: 'warning' as const
    }
  ];

  if (rentLoading || payLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/2">
      <div className="container mx-auto p-4 lg:p-6 space-y-6">
        
        {/* Dashboard Header */}
        <DashboardHeader 
          role="developer" 
          walletBalance={portfolioMetrics.totalEarnings}
          kycTier={2}
          kycProgress={66}
        />

        {/* Quick Actions */}
        <QuickActions 
          role="developer" 
          messageCount={0}
        />

        {/* Stats Grid */}
        <StatsGrid 
          role="developer" 
          stats={{
            properties: portfolioMetrics.totalContracts,
            inquiries: portfolioMetrics.activeContracts,
            inspections: portfolioMetrics.completedContracts,
            earnings: portfolioMetrics.totalEarnings
          }}
        />

        {/* Main Content Area */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column - Contracts */}
          <div className="lg:col-span-8 space-y-6">
            <PropertiesGrid 
              role="developer" 
              properties={contractsAsProperties}
              title="Recent Contracts"
            />
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-4">
            <RightSidebar 
              role="developer" 
              inspections={mockInspections}
              notifications={mockNotifications}
            />
          </div>
        </div>

        {/* Expandable Sections */}
        <ExpandableSections 
          role="developer"
          kycDetails={{
            documents: 5,
            verified: 4,
            pending: 1
          }}
        />
      </div>
    </div>
  );
};

export default DeveloperDashboard;
import { AdminKycLimitsDashboard } from '@/components/AdminKycLimitsDashboard';

export default function AdminKycLimits() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">KYC & Limits Management</h1>
          <p className="text-muted-foreground mt-2">
            Manage user KYC tiers, wallet limits, and transaction controls
          </p>
        </div>
        
        <AdminKycLimitsDashboard />
      </div>
    </div>
  );
}
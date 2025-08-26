import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react';
import { LogisticsKycTierBadge } from '@/components/logistics/LogisticsKycTierBadge';
import { LogisticsTierUpgradeCard } from '@/components/logistics/LogisticsTierUpgradeCard';
import { LogisticsDocumentUpload } from '@/components/logistics/LogisticsDocumentUpload';
import { useLogisticsKycTiers } from '@/hooks/useLogisticsKycTiers';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export default function LogisticsKycUpgrade() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [providerId, setProviderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const {
    kycData,
    documents,
    upgradeRequests,
    loading: kycLoading,
    uploading,
    uploadDocument,
    submitTierUpgradeRequest,
    getTierProgress,
    getRequiredDocumentsForTier,
    getMissingDocuments,
    canUpgradeToTier,
    refresh
  } = useLogisticsKycTiers(providerId || undefined);

  useEffect(() => {
    loadProviderData();
  }, []);

  const loadProviderData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/auth');
        return;
      }

      // Get logistics provider ID for this user
      const { data: provider, error } = await supabase
        .from('logistics_providers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (error || !provider) {
        toast({
          title: "Error",
          description: "Logistics provider profile not found",
          variant: "destructive"
        });
        navigate('/logistics/dashboard');
        return;
      }

      setProviderId(provider.id);
    } catch (error) {
      console.error('Error loading provider data:', error);
      navigate('/logistics/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleUpgradeRequest = async (targetTier: number) => {
    if (!providerId) return;

    const requiredDocs = getRequiredDocumentsForTier(targetTier);
    const approvedDocs = documents
      .filter(doc => doc.status === 'approved' && requiredDocs.includes(doc.document_type))
      .map(doc => doc.id);

    const success = await submitTierUpgradeRequest(targetTier, approvedDocs);
    if (success) {
      refresh();
    }
  };

  const getUpgradeRequestStatus = (tier: number) => {
    return upgradeRequests.find(req => req.requested_tier === tier);
  };

  const renderUpgradeRequestStatus = (tier: number) => {
    const request = getUpgradeRequestStatus(tier);
    if (!request) return null;

    const statusConfig = {
      pending: { icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-100', label: 'Under Review' },
      in_review: { icon: AlertCircle, color: 'text-blue-500', bg: 'bg-blue-100', label: 'In Review' },
      approved: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-100', label: 'Approved' },
      rejected: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-100', label: 'Rejected' }
    };

    const config = statusConfig[request.status as keyof typeof statusConfig];
    const Icon = config.icon;

    return (
      <Card className="border-l-4 border-l-primary">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Icon className={`h-5 w-5 ${config.color}`} />
            <div className="flex-1">
              <div className="font-medium">Tier {tier} Upgrade Request</div>
              <div className="text-sm text-muted-foreground">
                Submitted on {new Date(request.requested_at).toLocaleDateString()}
              </div>
            </div>
            <Badge className={`${config.bg} ${config.color} border-0`}>
              {config.label}
            </Badge>
          </div>
          
          {request.admin_notes && (
            <div className="mt-3 p-3 bg-muted rounded-lg">
              <div className="text-sm font-medium mb-1">Admin Notes:</div>
              <div className="text-sm text-muted-foreground">{request.admin_notes}</div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  if (loading || kycLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (!kycData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="text-lg font-medium mb-2">KYC Data Not Found</div>
          <div className="text-muted-foreground mb-4">
            Unable to load your KYC tier information.
          </div>
          <Button onClick={() => navigate('/logistics/dashboard')}>
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const { current: currentTier, canUpgradeTo, isMaxTier } = getTierProgress();

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="sm" onClick={() => navigate('/logistics/dashboard')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        
        <div className="flex-1">
          <h1 className="text-3xl font-bold">KYC Tier Upgrade</h1>
          <p className="text-muted-foreground">
            Upgrade your logistics provider tier to unlock more features
          </p>
        </div>
        
        <LogisticsKycTierBadge tier={currentTier} size="lg" />
      </div>

      <div className="space-y-8">
        {/* Current Status */}
        <Card>
          <CardHeader>
            <CardTitle>Current Status</CardTitle>
            <CardDescription>
              Your current tier and what you have access to
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-lg font-semibold">You are currently on Tier {currentTier}</div>
                <div className="text-muted-foreground">
                  {kycData.tier_1_approved_at && `Approved on ${new Date(kycData.tier_1_approved_at).toLocaleDateString()}`}
                </div>
              </div>
              <LogisticsKycTierBadge tier={currentTier} />
            </div>
          </CardContent>
        </Card>

        {/* Tier 2 Upgrade */}
        {(currentTier === 1 || canUpgradeTo === 2) && (
          <div className="space-y-4">
            {renderUpgradeRequestStatus(2)}
            
            {!getUpgradeRequestStatus(2) && (
              <LogisticsTierUpgradeCard
                currentTier={currentTier}
                targetTier={2}
                requiredDocuments={getRequiredDocumentsForTier(2)}
                uploadedDocuments={documents.map(doc => ({
                  document_type: doc.document_type,
                  status: doc.status as 'pending' | 'approved' | 'rejected',
                  rejection_reason: doc.rejection_reason
                }))}
                canUpgrade={canUpgradeToTier(2)}
                onUpgradeClick={() => handleUpgradeRequest(2)}
                onUploadClick={() => {}}
              />
            )}
          </div>
        )}

        {/* Tier 3 Upgrade */}
        {(currentTier >= 2 || canUpgradeTo === 3) && (
          <div className="space-y-4">
            {renderUpgradeRequestStatus(3)}
            
            {currentTier >= 2 && !getUpgradeRequestStatus(3) && (
              <LogisticsTierUpgradeCard
                currentTier={currentTier}
                targetTier={3}
                requiredDocuments={getRequiredDocumentsForTier(3)}
                uploadedDocuments={documents.map(doc => ({
                  document_type: doc.document_type,
                  status: doc.status as 'pending' | 'approved' | 'rejected',
                  rejection_reason: doc.rejection_reason
                }))}
                canUpgrade={canUpgradeToTier(3)}
                onUpgradeClick={() => handleUpgradeRequest(3)}
                onUploadClick={() => {}}
              />
            )}
          </div>
        )}

        {/* Max Tier Reached */}
        {isMaxTier && (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-6 text-center">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <div className="text-lg font-semibold text-green-800 mb-2">
                Congratulations!
              </div>
              <div className="text-green-700">
                You've reached the highest tier available. You now have access to all features and unlimited capabilities.
              </div>
            </CardContent>
          </Card>
        )}

        {/* Document Upload Modal */}
        {canUpgradeTo && (
          <LogisticsDocumentUpload
            onUpload={uploadDocument}
            uploading={uploading}
            requiredDocuments={getMissingDocuments(canUpgradeTo)}
            targetTier={canUpgradeTo}
          >
            <div />
          </LogisticsDocumentUpload>
        )}
      </div>
    </div>
  );
}
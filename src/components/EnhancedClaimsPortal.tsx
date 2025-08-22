import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  FileText, 
  Upload, 
  Eye, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Calendar as CalendarIcon,
  Camera,
  Shield,
  Plus,
  Download
} from 'lucide-react';
import { useClaims } from '@/hooks/useClaims';
import { useInsurance } from '@/hooks/useInsurance';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface ClaimSubmissionFormProps {
  onSubmit: () => void;
}

const ClaimSubmissionForm = ({ onSubmit }: ClaimSubmissionFormProps) => {
  const { userPolicies } = useInsurance();
  const { submitClaim, loading } = useClaims();
  const [selectedPolicy, setSelectedPolicy] = useState('');
  const [incidentType, setIncidentType] = useState('');
  const [incidentDate, setIncidentDate] = useState<Date>();
  const [description, setDescription] = useState('');
  const [claimAmount, setClaimAmount] = useState('');
  const [documents, setDocuments] = useState<File[]>([]);

  const incidentTypes = [
    'Fire Damage',
    'Water Damage',
    'Theft/Burglary',
    'Vandalism',
    'Natural Disaster',
    'Electrical Damage',
    'Other'
  ];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      setDocuments(Array.from(files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPolicy || !incidentType || !incidentDate || !description) {
      return;
    }

    const success = await submitClaim(selectedPolicy, {
      incidentType: incidentType,
      incidentDate: format(incidentDate, 'yyyy-MM-dd'),
      description: description,
      claimAmount: claimAmount ? parseFloat(claimAmount) : undefined,
      evidenceFiles: documents
    });

    if (success) {
      onSubmit();
      // Reset form
      setSelectedPolicy('');
      setIncidentType('');
      setIncidentDate(undefined);
      setDescription('');
      setClaimAmount('');
      setDocuments([]);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="policy">Insurance Policy *</Label>
          <Select value={selectedPolicy} onValueChange={setSelectedPolicy}>
            <SelectTrigger>
              <SelectValue placeholder="Select your policy" />
            </SelectTrigger>
            <SelectContent>
              {userPolicies.map((policy) => (
                <SelectItem key={policy.id} value={policy.id}>
                  {policy.plan.name} - {policy.policy_number}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="incident-type">Incident Type *</Label>
          <Select value={incidentType} onValueChange={setIncidentType}>
            <SelectTrigger>
              <SelectValue placeholder="Select incident type" />
            </SelectTrigger>
            <SelectContent>
              {incidentTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Incident Date *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !incidentDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {incidentDate ? format(incidentDate, "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={incidentDate}
                onSelect={setIncidentDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <Label htmlFor="claim-amount">Estimated Claim Amount (₦)</Label>
          <Input
            id="claim-amount"
            type="number"
            value={claimAmount}
            onChange={(e) => setClaimAmount(e.target.value)}
            placeholder="0.00"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Incident Description *</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Provide detailed description of the incident..."
          rows={4}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="documents">Supporting Documents</Label>
        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
          <input
            id="documents"
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx"
            onChange={handleFileUpload}
            className="hidden"
          />
          <label htmlFor="documents" className="cursor-pointer">
            <div className="text-center">
              <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-muted-foreground">
                Photos, PDFs, Word documents (Max 10MB each)
              </p>
            </div>
          </label>
          {documents.length > 0 && (
            <div className="mt-4 space-y-2">
              {documents.map((file, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <FileText className="w-4 h-4" />
                  <span>{file.name}</span>
                  <span className="text-muted-foreground">
                    ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        <FileText className="w-4 h-4 mr-2" />
        {loading ? 'Submitting Claim...' : 'Submit Claim'}
      </Button>
    </form>
  );
};

const ClaimStatusBadge = ({ status }: { status: string }) => {
  const getStatusConfig = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return { color: 'secondary', icon: Clock };
      case 'under_review':
        return { color: 'default', icon: Eye };
      case 'approved':
        return { color: 'default', icon: CheckCircle, className: 'bg-green-100 text-green-800' };
      case 'rejected':
        return { color: 'destructive', icon: XCircle };
      case 'settled':
        return { color: 'default', icon: CheckCircle, className: 'bg-blue-100 text-blue-800' };
      default:
        return { color: 'secondary', icon: AlertTriangle };
    }
  };

  const config = getStatusConfig(status);
  const IconComponent = config.icon;

  return (
    <Badge variant={config.color as any} className={config.className}>
      <IconComponent className="w-3 h-3 mr-1" />
      {status.replace('_', ' ').toUpperCase()}
    </Badge>
  );
};

export const EnhancedClaimsPortal = () => {
  const { claims, loading, getClaimStats, refreshClaims } = useClaims();
  const [showSubmissionDialog, setShowSubmissionDialog] = useState(false);
  
  const stats = getClaimStats();

  const getProgressValue = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 25;
      case 'under_review': return 50;
      case 'approved': return 75;
      case 'settled': return 100;
      case 'rejected': return 0;
      default: return 0;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Claims</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold">{stats.approved}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{stats.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Shield className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-lg font-bold">
                  {formatCurrency(stats.totalClaimAmount)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Claims Portal</h2>
          <p className="text-muted-foreground">
            Submit and track your insurance claims
          </p>
        </div>
        
        <Dialog open={showSubmissionDialog} onOpenChange={setShowSubmissionDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Submit New Claim
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Submit Insurance Claim</DialogTitle>
            </DialogHeader>
            <ClaimSubmissionForm 
              onSubmit={() => {
                setShowSubmissionDialog(false);
                refreshClaims();
              }} 
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Claims List */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList>
          <TabsTrigger value="all">All Claims</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="settled">Settled</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="animate-pulse space-y-3">
                      <div className="h-4 bg-muted rounded w-1/3" />
                      <div className="h-3 bg-muted rounded w-1/2" />
                      <div className="h-3 bg-muted rounded w-2/3" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : claims.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No claims submitted yet</h3>
                <p className="text-muted-foreground mb-4">
                  Submit your first insurance claim to get started
                </p>
                <Button onClick={() => setShowSubmissionDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Submit New Claim
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {claims.map((claim) => (
                <Card key={claim.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">
                          Claim #{claim.claim_number}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {claim.incident_type} • {format(new Date(claim.incident_date), 'PP')}
                        </p>
                      </div>
                      <ClaimStatusBadge status={claim.status} />
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Submitted</p>
                        <p className="font-medium">
                          {format(new Date(claim.submitted_at), 'PP')}
                        </p>
                      </div>
                      {claim.claim_amount && (
                        <div>
                          <p className="text-muted-foreground">Claim Amount</p>
                          <p className="font-medium">
                            {formatCurrency(claim.claim_amount)}
                          </p>
                        </div>
                      )}
                      {claim.settlement_amount && (
                        <div>
                          <p className="text-muted-foreground">Settlement Amount</p>
                          <p className="font-medium text-green-600">
                            {formatCurrency(claim.settlement_amount)}
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Progress</p>
                      <Progress value={getProgressValue(claim.status)} className="h-2" />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                      {claim.documents_urls && claim.documents_urls.length > 0 && (
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4 mr-2" />
                          Download Documents
                        </Button>
                      )}
                      {(claim.status === 'pending' || claim.status === 'under_review') && (
                        <Button variant="outline" size="sm">
                          <Camera className="w-4 h-4 mr-2" />
                          Add Evidence
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Filtered tabs would show filtered claims based on status */}
        <TabsContent value="pending">
          <div className="space-y-4">
            {claims.filter(claim => claim.status === 'pending').map((claim) => (
              <Card key={claim.id}>
                {/* Same claim card structure as above */}
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
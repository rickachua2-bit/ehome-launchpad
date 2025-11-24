import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  FileText, 
  Download, 
  Eye, 
  Search, 
  Filter,
  Calendar,
  Shield,
  CheckCircle,
  Clock,
  Folder,
  Share2
} from "lucide-react";
import { useInsurance } from "@/hooks/useInsurance";
import { useClaims } from "@/hooks/useClaims";
import { format } from "date-fns";

interface Document {
  id: string;
  name: string;
  type: 'policy' | 'claim' | 'receipt' | 'certificate';
  date: Date;
  size: string;
  policyNumber?: string;
  status: 'active' | 'expired' | 'pending';
}

export const PolicyDocumentsHub = () => {
  const { userPolicies } = useInsurance();
  const { claims } = useClaims();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");

  // Generate documents from policies and claims
  const documents: Document[] = [
    ...userPolicies.map(policy => ({
      id: policy.id,
      name: `${policy.plan.name} Policy Document`,
      type: 'policy' as const,
      date: new Date(policy.policy_start_date),
      size: '245 KB',
      policyNumber: policy.policy_number,
      status: policy.status as 'active' | 'expired' | 'pending'
    })),
    ...userPolicies.map(policy => ({
      id: `cert-${policy.id}`,
      name: `Insurance Certificate - ${policy.policy_number}`,
      type: 'certificate' as const,
      date: new Date(policy.policy_start_date),
      size: '180 KB',
      policyNumber: policy.policy_number,
      status: policy.status as 'active' | 'expired' | 'pending'
    })),
    ...claims.map(claim => ({
      id: claim.id,
      name: `Claim #${claim.claim_number} Documents`,
      type: 'claim' as const,
      date: new Date(claim.created_at),
      size: '1.2 MB',
      policyNumber: claim.policy?.policy_number,
      status: 'active' as const
    }))
  ];

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.policyNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || doc.type === selectedType;
    return matchesSearch && matchesType;
  });

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'policy': return Shield;
      case 'claim': return FileText;
      case 'certificate': return CheckCircle;
      case 'receipt': return Calendar;
      default: return FileText;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'expired': return 'secondary';
      case 'pending': return 'outline';
      default: return 'secondary';
    }
  };

  const documentTypes = [
    { value: 'all', label: 'All Documents', count: documents.length },
    { value: 'policy', label: 'Policies', count: documents.filter(d => d.type === 'policy').length },
    { value: 'certificate', label: 'Certificates', count: documents.filter(d => d.type === 'certificate').length },
    { value: 'claim', label: 'Claims', count: documents.filter(d => d.type === 'claim').length },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Document Center</h2>
          <p className="text-muted-foreground">
            Access and manage all your insurance documents
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
          <Button>
            <Download className="w-4 h-4 mr-2" />
            Download All
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {documentTypes.map((type) => (
          <Card 
            key={type.value}
            className={`cursor-pointer transition-all ${
              selectedType === type.value ? 'border-primary bg-primary/5' : ''
            }`}
            onClick={() => setSelectedType(type.value)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{type.label}</p>
                  <p className="text-2xl font-bold">{type.count}</p>
                </div>
                <Folder className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Documents List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredDocuments.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No documents found</h3>
              <p className="text-muted-foreground">
                {searchQuery ? 'Try adjusting your search' : 'Your documents will appear here'}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredDocuments.map((doc) => {
            const Icon = getDocumentIcon(doc.type);
            return (
              <Card key={doc.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-1">
                        <h4 className="font-semibold truncate">{doc.name}</h4>
                        <Badge variant={getStatusColor(doc.status)}>
                          {doc.status}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                        {doc.policyNumber && (
                          <span className="flex items-center gap-1">
                            <Shield className="w-3 h-3" />
                            {doc.policyNumber}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(doc.date, 'PP')}
                        </span>
                        <span>{doc.size}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Quick Actions */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-lg">Need Help?</CardTitle>
          <CardDescription>
            Can't find what you're looking for?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              Request Document
            </Button>
            <Button variant="outline" size="sm">
              Contact Support
            </Button>
            <Button variant="outline" size="sm">
              View FAQs
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

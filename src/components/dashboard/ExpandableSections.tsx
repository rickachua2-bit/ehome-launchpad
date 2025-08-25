import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Collapsible, 
  CollapsibleContent, 
  CollapsibleTrigger 
} from "@/components/ui/collapsible";
import { 
  ChevronDown, 
  Shield, 
  Bell, 
  Users, 
  CheckCircle, 
  AlertCircle,
  Clock,
  Trophy
} from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ExpandableSectionsProps {
  role: "agent" | "developer";
  kycDetails?: {
    documents: number;
    verified: number;
    pending: number;
  };
  crmSummary?: {
    totalLeads: number;
    activeLeads: number;
    convertedLeads: number;
  };
}

export const ExpandableSections = ({ 
  role, 
  kycDetails = { documents: 5, verified: 3, pending: 2 },
  crmSummary = { totalLeads: 25, activeLeads: 12, convertedLeads: 8 }
}: ExpandableSectionsProps) => {
  const navigate = useNavigate();
  const [openSections, setOpenSections] = useState<string[]>([]);

  const toggleSection = (section: string) => {
    setOpenSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  return (
    <div className="space-y-4">
      {/* KYC Verification Details */}
      <Card className="border-0 shadow-soft">
        <Collapsible 
          open={openSections.includes('kyc')}
          onOpenChange={() => toggleSection('kyc')}
        >
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  KYC Verification Details
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {kycDetails.verified}/{kycDetails.documents} Complete
                  </Badge>
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.includes('kyc') ? 'rotate-180' : ''}`} />
                </div>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0">
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-600">{kycDetails.verified}</div>
                    <div className="text-sm text-muted-foreground">Verified</div>
                  </div>
                  <div className="text-center p-4 bg-yellow-50 rounded-lg">
                    <Clock className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-yellow-600">{kycDetails.pending}</div>
                    <div className="text-sm text-muted-foreground">Pending</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <Trophy className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-600">{Math.round((kycDetails.verified / kycDetails.documents) * 100)}%</div>
                    <div className="text-sm text-muted-foreground">Complete</div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-medium">Required Documents</h4>
                  <div className="space-y-2">
                    {[
                      { name: 'Identity Verification', status: 'verified' },
                      { name: 'Address Proof', status: 'verified' },
                      { name: 'Professional License', status: 'verified' },
                      { name: 'Bank Account Details', status: 'pending' },
                      { name: 'Tax Information', status: 'pending' }
                    ].map((doc, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="text-sm">{doc.name}</span>
                        <Badge 
                          variant={doc.status === 'verified' ? 'default' : 'secondary'}
                          className={doc.status === 'verified' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                        >
                          {doc.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
                
                <Button 
                  className="w-full"
                  onClick={() => navigate(`/dashboard/${role}/profile`)}
                >
                  Complete Verification
                </Button>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Renewal Notifications */}
      <Card className="border-0 shadow-soft">
        <Collapsible 
          open={openSections.includes('renewals')}
          onOpenChange={() => toggleSection('renewals')}
        >
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  Renewal Notifications
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs bg-yellow-50 text-yellow-700">
                    2 Pending
                  </Badge>
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.includes('renewals') ? 'rotate-180' : ''}`} />
                </div>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0">
              <div className="space-y-3">
                {[
                  { 
                    title: 'Professional License', 
                    dueDate: '2024-12-15', 
                    status: 'urgent',
                    description: 'Real estate license renewal required'
                  },
                  { 
                    title: 'Insurance Policy', 
                    dueDate: '2025-01-30', 
                    status: 'pending',
                    description: 'Professional liability insurance'
                  }
                ].map((renewal, index) => (
                  <div key={index} className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-sm">{renewal.title}</h4>
                      <Badge 
                        variant={renewal.status === 'urgent' ? 'destructive' : 'secondary'}
                        className="text-xs"
                      >
                        {renewal.status === 'urgent' ? 'Urgent' : 'Pending'}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{renewal.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        Due: {new Date(renewal.dueDate).toLocaleDateString()}
                      </span>
                      <Button variant="outline" size="sm">
                        Renew
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* CRM Leads Summary */}
      {role === 'agent' && (
        <Card className="border-0 shadow-soft">
          <Collapsible 
            open={openSections.includes('crm')}
            onOpenChange={() => toggleSection('crm')}
          >
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    CRM Leads Summary
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {crmSummary.activeLeads} Active
                    </Badge>
                    <ChevronDown className={`h-4 w-4 transition-transform ${openSections.includes('crm') ? 'rotate-180' : ''}`} />
                  </div>
                </div>
              </CardHeader>
            </CollapsibleTrigger>
            
            <CollapsibleContent>
              <CardContent className="pt-0">
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{crmSummary.totalLeads}</div>
                      <div className="text-sm text-muted-foreground">Total Leads</div>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">{crmSummary.activeLeads}</div>
                      <div className="text-sm text-muted-foreground">Active</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{crmSummary.convertedLeads}</div>
                      <div className="text-sm text-muted-foreground">Converted</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Conversion Rate</span>
                      <span className="font-medium">{Math.round((crmSummary.convertedLeads / crmSummary.totalLeads) * 100)}%</span>
                    </div>
                    <Progress value={(crmSummary.convertedLeads / crmSummary.totalLeads) * 100} className="h-2" />
                  </div>
                  
                  <Button 
                    className="w-full"
                    onClick={() => navigate('/dashboard/agent/crm')}
                  >
                    View CRM Dashboard
                  </Button>
                </div>
              </CardContent>
            </CollapsibleContent>
          </Collapsible>
        </Card>
      )}
    </div>
  );
};
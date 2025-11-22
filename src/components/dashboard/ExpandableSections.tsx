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
  kycDetails = { documents: 0, verified: 0, pending: 0 },
  crmSummary = { totalLeads: 0, activeLeads: 0, convertedLeads: 0 }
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
                    {kycDetails.documents > 0 ? [
                      { name: 'Identity Verification', status: 'pending' },
                      { name: 'Address Proof', status: 'pending' },
                      { name: 'Professional License', status: 'pending' },
                      { name: 'Bank Account Details', status: 'pending' },
                      { name: 'Tax Information', status: 'pending' }
                    ].slice(0, kycDetails.documents).map((doc, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="text-sm">{doc.name}</span>
                        <Badge 
                          variant="secondary"
                          className="bg-yellow-100 text-yellow-800"
                        >
                          {doc.status}
                        </Badge>
                      </div>
                    )) : (
                      <div className="text-center py-4 text-muted-foreground">
                        No documents to verify
                      </div>
                    )}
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
                  <Badge variant="outline" className="text-xs bg-gray-50 text-gray-700">
                    0 Pending
                  </Badge>
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.includes('renewals') ? 'rotate-180' : ''}`} />
                </div>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0">
              <div className="space-y-3">
                <div className="text-center py-4 text-muted-foreground">
                  No pending renewals
                </div>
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
                    onClick={() => navigate(`/dashboard/${role}/crm`)}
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
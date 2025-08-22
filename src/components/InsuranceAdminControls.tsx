import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { 
  Shield, 
  Settings, 
  Users, 
  FileText, 
  DollarSign,
  CheckCircle,
  XCircle,
  Edit,
  Plus,
  Eye,
  AlertTriangle,
  TrendingUp
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface AdminSetting {
  id: string;
  setting_key: string;
  setting_value: any;
  description: string;
  updated_at: string;
}

interface ClaimForReview {
  id: string;
  claim_number: string;
  incident_type: string;
  claim_amount: number;
  status: string;
  submitted_at: string;
  user_id: string;
  policy_id: string;
}

interface SecurityVendor {
  id: string;
  company_name: string;
  contact_person: string;
  email: string;
  phone: string;
  is_verified: boolean;
  total_products: number;
  rating: number;
  created_at: string;
}

export const InsuranceAdminControls = () => {
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Insurance Admin Controls</h2>
          <p className="text-muted-foreground">
            Manage insurance providers, claims, and security vendors
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <FileText className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Claims</p>
                <p className="text-2xl font-bold">12</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Security Vendors</p>
                <p className="text-2xl font-bold">25</p>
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
                <p className="text-sm text-muted-foreground">Verified Vendors</p>
                <p className="text-2xl font-bold">18</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Commission</p>
                <p className="text-2xl font-bold">4.2%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Admin Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Admin controls will be fully functional once the database types are updated.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Insurance Admin Controls</h2>
          <p className="text-muted-foreground">
            Manage insurance providers, claims, and security vendors
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <FileText className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Claims</p>
                <p className="text-2xl font-bold">{pendingClaims.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Security Vendors</p>
                <p className="text-2xl font-bold">{securityVendors.length}</p>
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
                <p className="text-sm text-muted-foreground">Verified Vendors</p>
                <p className="text-2xl font-bold">
                  {securityVendors.filter(v => v.is_verified).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Commission</p>
                <p className="text-2xl font-bold">
                  {((commissionRates.homeowners + commissionRates.renters + commissionRates.security) / 3).toFixed(1)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="settings" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="claims">Claims Review</TabsTrigger>
          <TabsTrigger value="vendors">Security Vendors</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Commission Rates
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="homeowners-rate">Homeowners Insurance (%)</Label>
                  <Input
                    id="homeowners-rate"
                    type="number"
                    step="0.1"
                    value={commissionRates.homeowners}
                    onChange={(e) => setCommissionRates(prev => ({
                      ...prev,
                      homeowners: parseFloat(e.target.value) || 0
                    }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="renters-rate">Renters Insurance (%)</Label>
                  <Input
                    id="renters-rate"
                    type="number"
                    step="0.1"
                    value={commissionRates.renters}
                    onChange={(e) => setCommissionRates(prev => ({
                      ...prev,
                      renters: parseFloat(e.target.value) || 0
                    }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="security-rate">Security Products (%)</Label>
                  <Input
                    id="security-rate"
                    type="number"
                    step="0.1"
                    value={commissionRates.security}
                    onChange={(e) => setCommissionRates(prev => ({
                      ...prev,
                      security: parseFloat(e.target.value) || 0
                    }))}
                  />
                </div>
              </div>
              <Button onClick={updateCommissionRates}>
                <Settings className="w-4 h-4 mr-2" />
                Update Commission Rates
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Claims Review Tab */}
        <TabsContent value="claims" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pending Claims Review</CardTitle>
            </CardHeader>
            <CardContent>
              {pendingClaims.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No pending claims</h3>
                  <p className="text-muted-foreground">All claims have been reviewed</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Claim Number</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingClaims.map((claim) => (
                      <TableRow key={claim.id}>
                        <TableCell className="font-medium">
                          {claim.claim_number}
                        </TableCell>
                        <TableCell>{claim.incident_type}</TableCell>
                        <TableCell>
                          {claim.claim_amount ? formatCurrency(claim.claim_amount) : 'TBD'}
                        </TableCell>
                        <TableCell>
                          <Badge variant={claim.status === 'pending' ? 'secondary' : 'default'}>
                            {claim.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(claim.submitted_at)}</TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedClaim(claim);
                              setShowClaimDialog(true);
                            }}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            Review
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Vendors Tab */}
        <TabsContent value="vendors" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Vendor Management</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {securityVendors.map((vendor) => (
                    <TableRow key={vendor.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{vendor.company_name}</p>
                          <p className="text-sm text-muted-foreground">{vendor.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{vendor.contact_person}</p>
                          <p className="text-sm text-muted-foreground">{vendor.phone}</p>
                        </div>
                      </TableCell>
                      <TableCell>{vendor.total_products}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <span>{vendor.rating.toFixed(1)}</span>
                          <Shield className="w-4 h-4 text-amber-500" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={vendor.is_verified ? 'default' : 'secondary'}>
                          {vendor.is_verified ? 'Verified' : 'Pending'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={vendor.is_verified}
                            onCheckedChange={(checked) => 
                              toggleVendorVerification(vendor.id, checked)
                            }
                          />
                          <span className="text-sm">
                            {vendor.is_verified ? 'Verified' : 'Verify'}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Claims Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Total Claims This Month</span>
                    <Badge>{pendingClaims.length}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Average Processing Time</span>
                    <Badge>5.2 days</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Approval Rate</span>
                    <Badge className="bg-green-100 text-green-800">87%</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security Marketplace</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Active Vendors</span>
                    <Badge>{securityVendors.filter(v => v.is_verified).length}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Total Products</span>
                    <Badge>{securityVendors.reduce((sum, v) => sum + v.total_products, 0)}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Average Vendor Rating</span>
                    <Badge className="bg-blue-100 text-blue-800">
                      {(securityVendors.reduce((sum, v) => sum + v.rating, 0) / securityVendors.length || 0).toFixed(1)}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Claim Review Dialog */}
      <Dialog open={showClaimDialog} onOpenChange={setShowClaimDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Claim #{selectedClaim?.claim_number}</DialogTitle>
          </DialogHeader>
          {selectedClaim && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Incident Type</Label>
                  <p className="font-medium">{selectedClaim.incident_type}</p>
                </div>
                <div>
                  <Label>Claim Amount</Label>
                  <p className="font-medium">
                    {selectedClaim.claim_amount ? formatCurrency(selectedClaim.claim_amount) : 'Not specified'}
                  </p>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button
                  onClick={() => approveClaim(selectedClaim.id, selectedClaim.claim_amount)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve Claim
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => rejectClaim(selectedClaim.id, 'Insufficient evidence')}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject Claim
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
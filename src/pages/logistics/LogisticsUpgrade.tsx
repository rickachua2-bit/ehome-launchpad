import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Star, Upload, FileText, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { useLogisticsProfile } from "@/hooks/useLogisticsProfile";

export default function LogisticsUpgrade() {
  const { profile, getTierBenefits } = useLogisticsProfile();
  const currentTier = getTierBenefits();

  const tier2Benefits = {
    name: 'Tier 2 (Verified)',
    vehiclesAllowed: 5,
    features: ['Interstate deliveries', 'Priority matching', 'Up to 5 vehicles', 'Advanced analytics'],
    color: 'text-blue-600'
  };

  const requiredDocuments = [
    { name: 'Vehicle Registration Papers', status: 'pending', required: true },
    { name: 'Valid Driver\'s License', status: 'pending', required: true },
    { name: 'Insurance Certificate', status: 'pending', required: true },
    { name: 'Business Permit', status: 'pending', required: false },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">KYC Upgrade</h1>
          <p className="text-muted-foreground">Upgrade to Tier 2 for more opportunities</p>
        </div>
        <Badge variant="outline" className={`px-3 py-1 ${currentTier?.color === 'text-green-600' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
          <Star className="h-3 w-3 mr-1" />
          {currentTier?.name}
        </Badge>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-primary" />
            Upgrade Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Current: {currentTier?.name}</span>
              <span className="text-sm font-medium">Target: {tier2Benefits.name}</span>
            </div>
            <Progress value={0} className="w-full" />
            <p className="text-sm text-muted-foreground">
              Complete document verification to unlock Tier 2 benefits
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Benefits Comparison */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500"></div>
              Current Tier Benefits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {currentTier?.features.map((feature, index) => (
                <li key={index} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {feature}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-blue-500"></div>
              Tier 2 Benefits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tier2Benefits.features.map((feature, index) => (
                <li key={index} className="flex items-center gap-2 text-sm">
                  <Star className="h-4 w-4 text-blue-500" />
                  {feature}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Document Requirements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Document Requirements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {requiredDocuments.map((doc, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                    doc.status === 'completed' ? 'bg-green-100 text-green-600' :
                    doc.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-red-100 text-red-600'
                  }`}>
                    {doc.status === 'completed' ? <CheckCircle className="h-4 w-4" /> :
                     doc.status === 'pending' ? <Clock className="h-4 w-4" /> :
                     <AlertCircle className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="font-medium">{doc.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {doc.required ? 'Required' : 'Optional'}
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload
                </Button>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t">
            <Button size="lg" className="w-full" disabled>
              <Upload className="h-4 w-4 mr-2" />
              Submit for Review
            </Button>
            <p className="text-sm text-muted-foreground text-center mt-2">
              Upload all required documents to enable submission
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
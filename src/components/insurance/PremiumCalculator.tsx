import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { formatCurrency } from "@/lib/utils";
import { Calculator, Info, TrendingDown, TrendingUp } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export const PremiumCalculator = () => {
  const [propertyValue, setPropertyValue] = useState(5000000);
  const [propertyType, setPropertyType] = useState("detached");
  const [location, setLocation] = useState("urban");
  const [buildingAge, setBuildingAge] = useState("new");
  const [security, setSecurity] = useState("basic");
  const [coverageType, setCoverageType] = useState("comprehensive");

  const calculatePremium = () => {
    let baseRate = 0.012; // 1.2% of property value

    // Property type multiplier
    const typeMultipliers: Record<string, number> = {
      detached: 1.0,
      semiDetached: 1.1,
      apartment: 0.9,
      duplex: 1.15,
      bungalow: 0.95,
    };

    // Location risk multiplier
    const locationMultipliers: Record<string, number> = {
      urban: 1.0,
      suburban: 0.9,
      rural: 0.85,
      floodProne: 1.4,
      coastalArea: 1.3,
    };

    // Building age multiplier
    const ageMultipliers: Record<string, number> = {
      new: 0.9,
      "5-10": 1.0,
      "10-20": 1.1,
      "20plus": 1.25,
    };

    // Security features discount
    const securityDiscounts: Record<string, number> = {
      none: 0,
      basic: 0.05,
      advanced: 0.15,
      premium: 0.25,
    };

    // Coverage type multiplier
    const coverageMultipliers: Record<string, number> = {
      basic: 0.6,
      standard: 0.85,
      comprehensive: 1.0,
    };

    const typeMult = typeMultipliers[propertyType] || 1.0;
    const locMult = locationMultipliers[location] || 1.0;
    const ageMult = ageMultipliers[buildingAge] || 1.0;
    const secDiscount = securityDiscounts[security] || 0;
    const covMult = coverageMultipliers[coverageType] || 1.0;

    const basePremium = propertyValue * baseRate * typeMult * locMult * ageMult * covMult;
    const discountAmount = basePremium * secDiscount;
    const finalPremium = basePremium - discountAmount;

    const annualPremium = finalPremium;
    const monthlyPremium = annualPremium / 12;

    return {
      annual: annualPremium,
      monthly: monthlyPremium,
      discount: discountAmount,
      breakdown: {
        baseRate,
        typeMult,
        locMult,
        ageMult,
        secDiscount,
        covMult,
      }
    };
  };

  const premium = calculatePremium();
  const effectiveRate = (premium.annual / propertyValue) * 100;

  const getRiskLevel = () => {
    if (effectiveRate < 1.0) return { level: "Low", color: "text-green-500", icon: TrendingDown };
    if (effectiveRate < 1.5) return { level: "Medium", color: "text-yellow-500", icon: TrendingDown };
    return { level: "High", color: "text-red-500", icon: TrendingUp };
  };

  const risk = getRiskLevel();
  const RiskIcon = risk.icon;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            Premium Calculator
          </CardTitle>
          <CardDescription>
            Get an instant estimate of your insurance premium
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column - Inputs */}
            <div className="space-y-6">
              <div className="space-y-3">
                <Label>Property Value</Label>
                <div className="space-y-2">
                  <Input
                    type="number"
                    value={propertyValue}
                    onChange={(e) => setPropertyValue(Number(e.target.value))}
                    placeholder="Enter property value"
                  />
                  <Slider
                    value={[propertyValue]}
                    onValueChange={([val]) => setPropertyValue(val)}
                    min={1000000}
                    max={100000000}
                    step={500000}
                  />
                  <p className="text-sm text-muted-foreground text-right">
                    {formatCurrency(propertyValue)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Property Type</Label>
                <Select value={propertyType} onValueChange={setPropertyType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="detached">Detached House</SelectItem>
                    <SelectItem value="semiDetached">Semi-Detached</SelectItem>
                    <SelectItem value="apartment">Apartment/Flat</SelectItem>
                    <SelectItem value="duplex">Duplex</SelectItem>
                    <SelectItem value="bungalow">Bungalow</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Location</Label>
                <Select value={location} onValueChange={setLocation}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="urban">Urban Area</SelectItem>
                    <SelectItem value="suburban">Suburban</SelectItem>
                    <SelectItem value="rural">Rural Area</SelectItem>
                    <SelectItem value="floodProne">Flood-Prone Area</SelectItem>
                    <SelectItem value="coastalArea">Coastal Area</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Building Age</Label>
                <Select value={buildingAge} onValueChange={setBuildingAge}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">Less than 5 years</SelectItem>
                    <SelectItem value="5-10">5-10 years</SelectItem>
                    <SelectItem value="10-20">10-20 years</SelectItem>
                    <SelectItem value="20plus">More than 20 years</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Security Features</Label>
                <Select value={security} onValueChange={setSecurity}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="basic">Basic (Locks, Burglar Bars)</SelectItem>
                    <SelectItem value="advanced">Advanced (Alarm System)</SelectItem>
                    <SelectItem value="premium">Premium (24/7 Security, CCTV)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Coverage Type</Label>
                <Select value={coverageType} onValueChange={setCoverageType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="basic">Basic</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="comprehensive">Comprehensive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Right Column - Results */}
            <div className="space-y-4">
              <Card className="bg-primary/5 border-primary">
                <CardHeader>
                  <CardTitle className="text-lg">Estimated Premium</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Annual Premium</p>
                    <p className="text-3xl font-bold text-primary">
                      {formatCurrency(premium.annual)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Premium</p>
                    <p className="text-2xl font-semibold">
                      {formatCurrency(premium.monthly)}
                    </p>
                  </div>
                  {premium.discount > 0 && (
                    <div className="border-t pt-3">
                      <p className="text-sm text-green-600 font-medium">
                        Security Discount: {formatCurrency(premium.discount)}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Risk Assessment</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Risk Level</span>
                    <Badge variant="outline" className={risk.color}>
                      <RiskIcon className="h-3 w-3 mr-1" />
                      {risk.level}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Effective Rate</span>
                    <span className="font-medium">{effectiveRate.toFixed(2)}%</span>
                  </div>
                </CardContent>
              </Card>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  This is an estimate. Final premium may vary based on property inspection and additional factors. 
                  <Button variant="link" className="h-auto p-0 ml-1">
                    Get accurate quote
                  </Button>
                </AlertDescription>
              </Alert>

              <Button className="w-full" size="lg">
                Get Official Quote
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

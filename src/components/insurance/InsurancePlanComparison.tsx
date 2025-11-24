import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { Check, X, Info, Star } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface PlanFeature {
  name: string;
  basic: boolean | string;
  standard: boolean | string;
  comprehensive: boolean | string;
  tooltip?: string;
}

export const InsurancePlanComparison = () => {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("monthly");

  const pricing = {
    monthly: {
      basic: 26000,
      standard: 42000,
      comprehensive: 62000,
    },
    annual: {
      basic: 265000, // ~15% discount
      standard: 428000,
      comprehensive: 632000,
    }
  };

  const features: PlanFeature[] = [
    {
      name: "Fire & Lightning Damage",
      basic: true,
      standard: true,
      comprehensive: true,
      tooltip: "Coverage for damage caused by fire, explosion, and lightning strikes"
    },
    {
      name: "Maximum Coverage Amount",
      basic: "₦5M",
      standard: "₦15M",
      comprehensive: "₦50M",
      tooltip: "Maximum amount payable for a single claim"
    },
    {
      name: "Flood & Water Damage",
      basic: false,
      standard: true,
      comprehensive: true,
      tooltip: "Protection against flood and water damage from natural causes"
    },
    {
      name: "Theft & Burglary",
      basic: false,
      standard: true,
      comprehensive: true,
      tooltip: "Coverage for stolen or damaged property due to break-ins"
    },
    {
      name: "Contents Insurance",
      basic: false,
      standard: "Optional",
      comprehensive: true,
      tooltip: "Protection for personal belongings and furniture inside the property"
    },
    {
      name: "Temporary Accommodation",
      basic: false,
      standard: false,
      comprehensive: true,
      tooltip: "Alternative accommodation costs if property becomes uninhabitable"
    },
    {
      name: "Emergency Repairs",
      basic: "₦100k limit",
      standard: "₦500k limit",
      comprehensive: "Unlimited",
      tooltip: "Coverage for urgent repairs to prevent further damage"
    },
    {
      name: "Legal Liability Cover",
      basic: false,
      standard: "₦2M",
      comprehensive: "₦5M",
      tooltip: "Protection if someone is injured on your property"
    },
    {
      name: "Vandalism & Malicious Damage",
      basic: false,
      standard: true,
      comprehensive: true,
      tooltip: "Coverage for intentional damage to your property"
    },
    {
      name: "Storm & Hurricane Damage",
      basic: false,
      standard: true,
      comprehensive: true,
      tooltip: "Protection against storm, hurricane, and windstorm damage"
    },
    {
      name: "Claims Processing Time",
      basic: "5-7 days",
      standard: "3-5 days",
      comprehensive: "24-48 hours",
      tooltip: "Average time from claim submission to approval"
    },
    {
      name: "24/7 Customer Support",
      basic: "Email only",
      standard: "Phone & Email",
      comprehensive: "Priority support",
      tooltip: "Access to customer service channels"
    },
    {
      name: "Premium Payment Flexibility",
      basic: "Monthly/Annual",
      standard: "Weekly/Monthly/Annual",
      comprehensive: "Daily/Weekly/Monthly/Annual",
      tooltip: "Available payment frequency options"
    },
    {
      name: "No-Claims Discount",
      basic: false,
      standard: "Up to 10%",
      comprehensive: "Up to 20%",
      tooltip: "Discount for years without claims"
    },
    {
      name: "Personal Belongings Away from Home",
      basic: false,
      standard: false,
      comprehensive: true,
      tooltip: "Coverage for items lost or damaged while traveling"
    },
  ];

  const plans = [
    {
      name: "Basic",
      key: "basic" as const,
      description: "Essential protection for budget-conscious homeowners",
      popular: false,
      color: "border-border"
    },
    {
      name: "Standard",
      key: "standard" as const,
      description: "Comprehensive coverage for most properties",
      popular: true,
      color: "border-primary"
    },
    {
      name: "Comprehensive",
      key: "comprehensive" as const,
      description: "Premium protection with maximum benefits",
      popular: false,
      color: "border-border"
    }
  ];

  const renderFeatureValue = (value: boolean | string) => {
    if (typeof value === "boolean") {
      return value ? (
        <Check className="h-5 w-5 text-green-500 mx-auto" />
      ) : (
        <X className="h-5 w-5 text-muted-foreground mx-auto" />
      );
    }
    return <span className="text-sm font-medium">{value}</span>;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Compare Insurance Plans</CardTitle>
          <CardDescription>
            Choose the plan that best fits your property protection needs
          </CardDescription>
          <div className="flex gap-2 mt-4">
            <Button
              variant={billingPeriod === "monthly" ? "default" : "outline"}
              onClick={() => setBillingPeriod("monthly")}
            >
              Monthly
            </Button>
            <Button
              variant={billingPeriod === "annual" ? "default" : "outline"}
              onClick={() => setBillingPeriod("annual")}
            >
              Annual (Save 15%)
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Mobile View - Card Based */}
      <div className="lg:hidden space-y-4">
        {plans.map((plan) => (
          <Card key={plan.key} className={`${plan.color} ${plan.popular ? 'border-2' : ''}`}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                </div>
                {plan.popular && (
                  <Badge className="bg-primary">
                    <Star className="h-3 w-3 mr-1" />
                    Popular
                  </Badge>
                )}
              </div>
              <div className="mt-4">
                <div className="text-3xl font-bold">
                  {formatCurrency(pricing[billingPeriod][plan.key])}
                </div>
                <p className="text-sm text-muted-foreground">
                  per {billingPeriod === "monthly" ? "month" : "year"}
                </p>
              </div>
              <Button className="w-full mt-4" variant={plan.popular ? "default" : "outline"}>
                Select {plan.name}
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {features.map((feature, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
                    <span className="text-sm">{feature.name}</span>
                    {renderFeatureValue(feature[plan.key])}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Desktop View - Table */}
      <div className="hidden lg:block">
        <div className="grid grid-cols-4 gap-4">
          {/* Feature Names Column */}
          <div className="space-y-2">
            <div className="h-32" /> {/* Spacer for plan headers */}
            {features.map((feature, index) => (
              <TooltipProvider key={index}>
                <div className="flex items-center h-12 px-4">
                  <span className="text-sm font-medium">{feature.name}</span>
                  {feature.tooltip && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-4 w-4 ml-2 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs">{feature.tooltip}</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
              </TooltipProvider>
            ))}
          </div>

          {/* Plan Columns */}
          {plans.map((plan) => (
            <Card key={plan.key} className={`${plan.color} ${plan.popular ? 'border-2' : ''}`}>
              <CardHeader className="h-32">
                <div className="flex items-center justify-between mb-2">
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  {plan.popular && (
                    <Badge className="bg-primary">
                      <Star className="h-3 w-3 mr-1" />
                      Popular
                    </Badge>
                  )}
                </div>
                <div className="text-2xl font-bold">
                  {formatCurrency(pricing[billingPeriod][plan.key])}
                </div>
                <p className="text-xs text-muted-foreground">
                  per {billingPeriod === "monthly" ? "month" : "year"}
                </p>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full mb-4" variant={plan.popular ? "default" : "outline"}>
                  Select Plan
                </Button>
                {features.map((feature, idx) => (
                  <div key={idx} className="flex items-center justify-center h-12">
                    {renderFeatureValue(feature[plan.key])}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

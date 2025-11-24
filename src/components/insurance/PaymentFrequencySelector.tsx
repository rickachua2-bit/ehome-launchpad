import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Calendar, TrendingDown } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PaymentFrequencySelectorProps {
  monthlyPremium: number;
  selectedFrequency: string;
  onSelectFrequency: (frequency: string) => void;
}

interface FrequencyOption {
  value: string;
  label: string;
  description: string;
  multiplier: number;
  discount?: number;
  popular?: boolean;
}

export const PaymentFrequencySelector = ({
  monthlyPremium,
  selectedFrequency,
  onSelectFrequency,
}: PaymentFrequencySelectorProps) => {
  const frequencies: FrequencyOption[] = [
    {
      value: "daily",
      label: "Daily",
      description: "Pay a small amount every day",
      multiplier: 30,
      discount: 0,
    },
    {
      value: "weekly",
      label: "Weekly",
      description: "Pay once per week",
      multiplier: 4.33,
      discount: 0,
    },
    {
      value: "biweekly",
      label: "Bi-Weekly",
      description: "Pay every 2 weeks",
      multiplier: 2.17,
      discount: 0,
    },
    {
      value: "monthly",
      label: "Monthly",
      description: "Standard monthly payment",
      multiplier: 1,
      discount: 0,
      popular: true,
    },
    {
      value: "annual",
      label: "Annual",
      description: "Pay once per year",
      multiplier: 1 / 12,
      discount: 15,
      popular: true,
    },
  ];

  const calculateAmount = (freq: FrequencyOption) => {
    const baseAmount = monthlyPremium / freq.multiplier;
    const discountAmount = freq.discount ? baseAmount * (freq.discount / 100) : 0;
    return baseAmount - discountAmount;
  };

  const calculateAnnualSavings = (freq: FrequencyOption) => {
    if (!freq.discount) return 0;
    return (monthlyPremium * 12) * (freq.discount / 100);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Calendar className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Choose Your Payment Frequency</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        {frequencies.map((freq) => {
          const amount = calculateAmount(freq);
          const isSelected = selectedFrequency === freq.value;
          const savings = calculateAnnualSavings(freq);

          return (
            <Card
              key={freq.value}
              className={cn(
                "cursor-pointer transition-all hover:shadow-lg relative",
                isSelected
                  ? "border-primary ring-2 ring-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              )}
              onClick={() => onSelectFrequency(freq.value)}
            >
              {freq.popular && (
                <Badge
                  className="absolute -top-2 -right-2 bg-primary text-primary-foreground"
                  variant="default"
                >
                  Popular
                </Badge>
              )}
              {freq.discount > 0 && (
                <Badge
                  className="absolute -top-2 -right-2 bg-success text-white"
                  variant="default"
                >
                  <TrendingDown className="h-3 w-3 mr-1" />
                  Save {freq.discount}%
                </Badge>
              )}

              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold">{freq.label}</h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      {freq.description}
                    </p>
                  </div>
                  {isSelected && (
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                      <Check className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t">
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(amount)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    per {freq.value === "biweekly" ? "2 weeks" : freq.value.replace("ly", "")}
                  </p>

                  {savings > 0 && (
                    <p className="text-xs text-success font-medium mt-2">
                      Save {formatCurrency(savings)}/year
                    </p>
                  )}

                  {freq.value === "daily" && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Less than cost of 1 bottle of water!
                    </p>
                  )}

                  {freq.value === "annual" && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Equivalent to {formatCurrency(monthlyPremium)}/month
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Payment Comparison */}
      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {selectedFrequency === "annual" ? "Annual" : "Monthly"} equivalent
              </p>
              <p className="text-lg font-semibold">
                {formatCurrency(
                  selectedFrequency === "annual"
                    ? monthlyPremium * 12 * 0.85
                    : monthlyPremium
                )}
              </p>
            </div>
            {selectedFrequency === "annual" && (
              <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                You save {formatCurrency(monthlyPremium * 12 * 0.15)} per year!
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
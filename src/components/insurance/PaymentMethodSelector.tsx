import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wallet, CreditCard, Smartphone, Building2, QrCode, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaymentMethodSelectorProps {
  selectedMethod: string;
  onSelectMethod: (method: string) => void;
  walletBalance?: number;
}

interface PaymentMethod {
  value: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  recommended?: boolean;
  instantConfirmation?: boolean;
}

export const PaymentMethodSelector = ({
  selectedMethod,
  onSelectMethod,
  walletBalance = 0,
}: PaymentMethodSelectorProps) => {
  const methods: PaymentMethod[] = [
    {
      value: "wallet",
      label: "eHomes Wallet",
      description: `Balance: ₦${walletBalance.toLocaleString()}`,
      icon: <Wallet className="h-6 w-6" />,
      recommended: true,
      instantConfirmation: true,
    },
    {
      value: "card",
      label: "Debit/Credit Card",
      description: "Pay with Mastercard, Visa, Verve",
      icon: <CreditCard className="h-6 w-6" />,
      instantConfirmation: true,
    },
    {
      value: "bank_transfer",
      label: "Bank Transfer",
      description: "Transfer from any Nigerian bank",
      icon: <Building2 className="h-6 w-6" />,
      instantConfirmation: false,
    },
    {
      value: "mobile_money",
      label: "Mobile Money",
      description: "Opay, Palmpay, Moniepoint",
      icon: <Smartphone className="h-6 w-6" />,
      instantConfirmation: true,
    },
    {
      value: "ussd",
      label: "USSD Payment",
      description: "Dial *123# from any phone",
      icon: <QrCode className="h-6 w-6" />,
      instantConfirmation: true,
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-1">Select Payment Method</h3>
        <p className="text-sm text-muted-foreground">
          Choose how you'd like to pay for your insurance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {methods.map((method) => {
          const isSelected = selectedMethod === method.value;
          const isWalletInsufficient = method.value === "wallet" && walletBalance <= 0;

          return (
            <Card
              key={method.value}
              className={cn(
                "cursor-pointer transition-all hover:shadow-lg relative",
                isSelected
                  ? "border-primary ring-2 ring-primary bg-primary/5"
                  : "border-border hover:border-primary/50",
                isWalletInsufficient && "opacity-50 cursor-not-allowed"
              )}
              onClick={() => !isWalletInsufficient && onSelectMethod(method.value)}
            >
              {method.recommended && (
                <Badge
                  className="absolute -top-2 -right-2 bg-primary text-primary-foreground"
                  variant="default"
                >
                  Recommended
                </Badge>
              )}

              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    {method.icon}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold truncate">{method.label}</h4>
                      {isSelected && (
                        <div className="flex-shrink-0 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                          <Check className="h-3 w-3 text-primary-foreground" />
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {method.description}
                    </p>

                    {method.instantConfirmation && (
                      <Badge
                        variant="outline"
                        className="mt-2 text-xs bg-success/10 text-success border-success/20"
                      >
                        Instant confirmation
                      </Badge>
                    )}

                    {isWalletInsufficient && method.value === "wallet" && (
                      <Badge
                        variant="outline"
                        className="mt-2 text-xs bg-destructive/10 text-destructive border-destructive/20"
                      >
                        Insufficient balance
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Payment Info */}
      {selectedMethod === "bank_transfer" && (
        <Card className="bg-info/5 border-info/20">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              <strong>Note:</strong> Bank transfers may take 10-30 minutes to confirm. 
              You'll receive a notification once your payment is verified.
            </p>
          </CardContent>
        </Card>
      )}

      {selectedMethod === "ussd" && (
        <Card className="bg-info/5 border-info/20">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              <strong>How to pay via USSD:</strong> After clicking "Pay Now", you'll receive 
              a USSD code to dial on your phone. Follow the prompts to complete payment.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
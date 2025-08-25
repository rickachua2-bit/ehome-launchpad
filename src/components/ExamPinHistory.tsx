import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useExamPins } from '@/hooks/useExamPins';
import { useToast } from '@/hooks/use-toast';
import { 
  GraduationCap, 
  Copy, 
  Download, 
  Clock,
  Loader2,
  AlertCircle 
} from 'lucide-react';

export const ExamPinHistory = () => {
  const { purchases, loading, error, refetch } = useExamPins();
  const { toast } = useToast();

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "PIN copied to clipboard",
      });
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      toast({
        title: "Copied!",
        description: "PIN copied to clipboard",
      });
    }
  };

  const downloadPinDetails = (purchase: any) => {
    const pinDetails = `
EXAM PIN PURCHASE RECEIPT
========================
Product: ${purchase.product_id}
PIN: ${purchase.pin_code}
Serial: ${purchase.pin_serial || 'N/A'}
Reference: ${purchase.reference}
Purchase Date: ${new Date(purchase.purchase_date).toLocaleString()}
Amount: ₦${purchase.amount.toLocaleString()}
${purchase.expires_at ? `Expires: ${new Date(purchase.expires_at).toLocaleString()}` : ''}

Important: Keep this PIN safe and secure.
Use it to check your exam results when available.

Powered by eHomes Super App
`;

    const blob = new Blob([pinDetails], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `exam-pin-${purchase.reference}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Downloaded",
      description: "PIN details saved to your device",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading exam PIN history...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={refetch} variant="outline">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (purchases.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Exam PIN History
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center py-12">
          <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No exam PIN purchases yet</p>
          <p className="text-sm text-muted-foreground mt-2">
            Your purchased PINs will appear here
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5" />
          Exam PIN History ({purchases.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {purchases.map((purchase) => (
          <div 
            key={purchase.id} 
            className="border rounded-lg p-4 space-y-3 hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold">{purchase.product_id}</h4>
                  <Badge variant="secondary">
                    Qty: {purchase.quantity}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Provider: {purchase.provider_code}
                </p>
                <p className="text-sm text-muted-foreground">
                  Reference: {purchase.reference}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatCurrency(purchase.amount)}</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(purchase.purchase_date).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="bg-muted rounded p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">PIN Code:</span>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(purchase.pin_code)}
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => downloadPinDetails(purchase)}
                  >
                    <Download className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              <code className="text-sm font-mono bg-background px-2 py-1 rounded">
                {purchase.pin_code}
              </code>
              {purchase.pin_serial && (
                <div className="mt-2">
                  <span className="text-xs text-muted-foreground">
                    Serial: {purchase.pin_serial}
                  </span>
                </div>
              )}
            </div>

            {purchase.expires_at && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Expires: {new Date(purchase.expires_at).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
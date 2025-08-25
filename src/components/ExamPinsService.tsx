import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useWallet } from '@/hooks/useWallet';
import { 
  GraduationCap, 
  Loader2, 
  CheckCircle, 
  Copy, 
  Download, 
  RefreshCw,
  AlertCircle,
  CreditCard,
  Clock
} from 'lucide-react';

interface ExamPinProduct {
  id: string;
  name: string;
  price: number;
  description: string;
  provider_code: string;
  variation_code?: string;
}

interface PurchasedPin {
  pin_code: string;
  pin_serial?: string;
  product_id: string;
  reference: string;
  expires_at?: string;
  additional_info?: any;
}

export const ExamPinsService = () => {
  const [products, setProducts] = useState<ExamPinProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ExamPinProduct | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [purchasedPin, setPurchasedPin] = useState<PurchasedPin | null>(null);
  const [showPinModal, setShowPinModal] = useState(false);
  const [error, setError] = useState<string>('');
  
  const { toast } = useToast();
  const { wallet } = useWallet();

  useEffect(() => {
    fetchExamPinProducts();
  }, []);

  const fetchExamPinProducts = async () => {
    try {
      setLoading(true);
      setError('');
      
      const { data, error } = await supabase.functions.invoke('payscribe-exam-pins', {
        body: {},
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (error) throw error;

      if (data.success) {
        setProducts(data.data || []);
      } else {
        throw new Error(data.error || 'Failed to fetch exam PIN products');
      }
    } catch (err: any) {
      console.error('Error fetching exam PIN products:', err);
      setError('Exam PIN service temporarily unavailable. Please try again later.');
      toast({
        title: "Service Unavailable",
        description: "Unable to load exam PIN products. Please try again later.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (product: ExamPinProduct) => {
    if (!wallet || wallet.balance < (product.price * quantity)) {
      toast({
        title: "Insufficient Balance",
        description: "Please add funds to your wallet first",
        variant: "destructive"
      });
      return;
    }

    try {
      setPurchasing(true);
      setSelectedProduct(product);
      
      const { data, error } = await supabase.functions.invoke('payscribe-exam-pins', {
        body: {
          product_id: product.id,
          provider_code: product.provider_code,
          variation_code: product.variation_code,
          amount: product.price,
          quantity: quantity
        }
      });

      if (error) throw error;

      if (data.success) {
        const pinData: PurchasedPin = {
          pin_code: data.pin_code,
          pin_serial: data.pin_serial,
          product_id: product.id,
          reference: data.reference,
          expires_at: data.expires_at,
          additional_info: data.additional_info
        };
        
        setPurchasedPin(pinData);
        setShowPinModal(true);
        
        toast({
          title: "Purchase Successful",
          description: `Your ${product.name} PIN has been generated successfully!`,
        });
      } else {
        throw new Error(data.error || 'Purchase failed');
      }
    } catch (error: any) {
      console.error('Purchase error:', error);
      toast({
        title: "Purchase Failed",
        description: error.message || "Unable to complete purchase. Please try again.",
        variant: "destructive"
      });
    } finally {
      setPurchasing(false);
      setSelectedProduct(null);
    }
  };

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

  const downloadPinDetails = () => {
    if (!purchasedPin) return;
    
    const pinDetails = `
EXAM PIN PURCHASE RECEIPT
========================
Product: ${products.find(p => p.id === purchasedPin.product_id)?.name || purchasedPin.product_id}
PIN: ${purchasedPin.pin_code}
Serial: ${purchasedPin.pin_serial || 'N/A'}
Reference: ${purchasedPin.reference}
Purchase Date: ${new Date().toLocaleString()}
${purchasedPin.expires_at ? `Expires: ${new Date(purchasedPin.expires_at).toLocaleString()}` : ''}

Important: Keep this PIN safe and secure.
Use it to check your exam results when available.

Powered by eHomes Super App
`;

    const blob = new Blob([pinDetails], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `exam-pin-${purchasedPin.reference}.txt`;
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
      <Card className="card-elevated max-w-4xl mx-auto">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading exam PIN products...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="card-elevated max-w-4xl mx-auto">
        <CardContent className="py-12">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>{error}</span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={fetchExamPinProducts}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Exam PIN Purchase Service
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Purchase official exam result checker PINs from WAEC, NECO, JAMB, NABTEB and more
          </p>
        </CardHeader>
      </Card>

      {wallet && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">Wallet Balance:</span>
              </div>
              <span className="text-lg font-bold">{formatCurrency(wallet.balance)}</span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Available Exam PINs</h3>
          <Button variant="outline" size="sm" onClick={fetchExamPinProducts}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {products.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No exam PIN products available at the moment</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((product) => (
              <Card key={product.id} className="card-elevated hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{product.name}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {product.description}
                      </p>
                    </div>
                    <Badge variant="secondary" className="ml-2">
                      {formatCurrency(product.price)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`quantity-${product.id}`} className="text-sm">
                      Quantity:
                    </Label>
                    <Input
                      id={`quantity-${product.id}`}
                      type="number"
                      min="1"
                      max="10"
                      value={quantity}
                      onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                      className="w-20"
                    />
                  </div>

                  {quantity > 1 && (
                    <div className="text-sm text-muted-foreground">
                      Total: {formatCurrency(product.price * quantity)}
                    </div>
                  )}

                  <Button 
                    className="w-full"
                    onClick={() => handlePurchase(product)}
                    disabled={purchasing || (wallet && wallet.balance < (product.price * quantity))}
                  >
                    {purchasing && selectedProduct?.id === product.id ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <GraduationCap className="w-4 h-4 mr-2" />
                    )}
                    {wallet && wallet.balance < (product.price * quantity) 
                      ? 'Insufficient Balance' 
                      : 'Purchase PIN'
                    }
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* PIN Details Modal */}
      <Dialog open={showPinModal} onOpenChange={setShowPinModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Purchase Successful!
            </DialogTitle>
          </DialogHeader>
          
          {purchasedPin && (
            <div className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Keep your PIN safe and secure. Use it to check your exam results.
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium">Product:</Label>
                  <p className="text-sm text-muted-foreground">
                    {products.find(p => p.id === purchasedPin.product_id)?.name}
                  </p>
                </div>

                <div>
                  <Label className="text-sm font-medium">PIN:</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="flex-1 p-2 bg-muted rounded text-sm font-mono">
                      {purchasedPin.pin_code}
                    </code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(purchasedPin.pin_code)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {purchasedPin.pin_serial && (
                  <div>
                    <Label className="text-sm font-medium">Serial:</Label>
                    <p className="text-sm font-mono text-muted-foreground">
                      {purchasedPin.pin_serial}
                    </p>
                  </div>
                )}

                <div>
                  <Label className="text-sm font-medium">Reference:</Label>
                  <p className="text-sm font-mono text-muted-foreground">
                    {purchasedPin.reference}
                  </p>
                </div>

                {purchasedPin.expires_at && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>Expires: {new Date(purchasedPin.expires_at).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => copyToClipboard(purchasedPin.pin_code)}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy PIN
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={downloadPinDetails}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>

              <Button 
                className="w-full"
                onClick={() => {
                  setShowPinModal(false);
                  setPurchasedPin(null);
                }}
              >
                Done
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
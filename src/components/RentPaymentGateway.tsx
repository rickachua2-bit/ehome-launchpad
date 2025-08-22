import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useRentPayments, RentPayment } from '@/hooks/useRentPayments';
import { Loader2, Calendar, AlertCircle, Wallet, CreditCard } from 'lucide-react';
import jsPDF from 'jspdf';

export const RentPaymentGateway = () => {
  const { payments, loading, refetch } = useRentPayments();
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<Record<string, string>>({});
  const [paystackRefs, setPaystackRefs] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const pendingPayments = useMemo(
    () => payments.filter(p => p.status === 'pending' || p.status === 'overdue'),
    [payments]
  );

  const initiatePaystack = async (payment: RentPayment) => {
    try {
      setVerifyingId(payment.id);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) throw new Error('No user email found');

      const { data, error } = await supabase.functions.invoke('paystack-payment', {
        body: {
          amount: Math.round(Number(payment.amount) * 100) / 100, // pass in NGN
          email: user.email,
          metadata: { rent_payment_id: payment.id },
        },
      });
      if (error) throw error;

      const { authorization_url, reference } = data as { authorization_url: string; reference: string };
      setPaystackRefs(prev => ({ ...prev, [payment.id]: reference }));
      window.open(authorization_url, '_blank');
      toast({ title: 'Payment initiated', description: 'Complete the payment in the new tab, then click Verify.' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to initiate Paystack payment';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    } finally {
      setVerifyingId(null);
    }
  };

  const verifyAndMarkPaid = async (payment: RentPayment) => {
    try {
      const ref = paystackRefs[payment.id];
      if (!ref) {
        toast({ title: 'Missing reference', description: 'Start payment first to get a reference.', variant: 'destructive' });
        return;
      }
      setVerifyingId(payment.id);

      const { data, error } = await supabase.functions.invoke('paystack-verify', {
        body: { reference: ref },
      });
      if (error) throw error;

      if (!data?.status) throw new Error('Verification failed');

      const { error: upErr } = await supabase
        .from('rent_payments')
        .update({
          status: 'paid',
          paid_date: new Date().toISOString(),
          payment_method: 'card',
          payment_reference: ref,
        })
        .eq('id', payment.id);
      if (upErr) throw upErr;

      // Generate a simple PDF receipt for download
      generatePdfReceipt(payment, ref);

      toast({ title: 'Payment verified', description: 'Rent payment marked as paid.' });
      await refetch();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Verification failed';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    } finally {
      setVerifyingId(null);
    }
  };

  const generatePdfReceipt = (payment: RentPayment, reference: string) => {
    const doc = new jsPDF();
    const pad = 14;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('eHomes Rent Payment Receipt', pad, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text(`Reference: ${reference}`, pad, 35);
    doc.text(`Payment ID: ${payment.id}`, pad, 42);
    doc.text(`Property ID: ${payment.property_id}`, pad, 49);
    doc.text(`Tenant ID: ${payment.tenant_id}`, pad, 56);
    if (payment.landlord_id) doc.text(`Landlord ID: ${payment.landlord_id}`, pad, 63);

    doc.text(`Amount: ₦${Number(payment.amount).toLocaleString()}`, pad, 78);
    doc.text(`Status: paid`, pad, 85);
    doc.text(`Paid Date: ${new Date().toLocaleString()}`, pad, 92);
    doc.text(`Due Date: ${new Date(payment.due_date).toLocaleDateString()}`, pad, 99);

    doc.setDrawColor(60);
    doc.line(pad, 68, 195 - pad, 68);

    doc.setFontSize(10);
    doc.text('Thank you for your payment.', pad, 115);
    doc.text('Keep this receipt for your records.', pad, 121);

    doc.save(`rent-receipt-${reference}.pdf`);
  };

  return (
    <Card className="card-elevated">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Rent Payments
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Loading rent payments...
          </div>
        ) : pendingPayments.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">No pending or overdue rent payments</div>
        ) : (
          <div className="space-y-3">
            {pendingPayments.map((p) => (
              <div key={p.id} className="border rounded-lg p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">₦{Number(p.amount).toLocaleString()}</span>
                    <Badge variant={p.status === 'overdue' ? 'destructive' : 'secondary'}>
                      {p.status}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Due: {new Date(p.due_date).toLocaleDateString()} {p.late_fee ? `• Late fee: ₦${Number(p.late_fee).toLocaleString()}` : ''}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Select
                    value={selectedMethod[p.id] || 'card'}
                    onValueChange={(v) => setSelectedMethod((prev) => ({ ...prev, [p.id]: v }))}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="card">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4" /> Card (Paystack)
                        </div>
                      </SelectItem>
                      <SelectItem value="bank_transfer" disabled>
                        Bank Transfer (Coming soon)
                      </SelectItem>
                      <SelectItem value="wallet" disabled>
                        <div className="flex items-center gap-2">
                          <Wallet className="w-4 h-4" /> Wallet (Coming soon)
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  {!paystackRefs[p.id] ? (
                    <Button onClick={() => initiatePaystack(p)} disabled={verifyingId === p.id}>
                      {verifyingId === p.id ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CreditCard className="w-4 h-4 mr-2" />
                      )}
                      Pay Now
                    </Button>
                  ) : (
                    <Button variant="outline" onClick={() => verifyAndMarkPaid(p)} disabled={verifyingId === p.id}>
                      {verifyingId === p.id ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <AlertCircle className="w-4 h-4 mr-2" />
                      )}
                      Verify Payment
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

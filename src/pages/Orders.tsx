import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useEffect } from 'react';
import { useOrders } from '@/hooks/useOrders';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

export default function OrdersPage() {
  const { orders, loading, formatCurrency } = useOrders();

  useEffect(() => {
    document.title = 'My Orders | eHomes Marketplace';
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">My Orders</h1>
        <p className="text-muted-foreground mb-6">Track pending, in-transit and completed orders.</p>

        {loading ? (
          <div>Loading...</div>
        ) : orders.length === 0 ? (
          <div className="text-muted-foreground">
            You have no orders yet. <Link to="/dashboard/user/marketplace" className="text-primary underline">Shop now</Link>.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(o => (
              <div key={o.id} className="border rounded-md p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium">Order {o.order_number}</div>
                  <div className="text-sm text-muted-foreground">Total: {formatCurrency((o as any).final_amount || o.total_amount)}</div>
                  {o.delivery_date && (
                    <div className="text-xs text-muted-foreground">Est. Delivery: {o.delivery_date}</div>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline">{o.order_status}</Badge>
                  <Badge variant="outline">{o.payment_status}</Badge>
                  <Button variant="ghost" asChild>
                    <Link to="/dashboard/user/marketplace">Reorder</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

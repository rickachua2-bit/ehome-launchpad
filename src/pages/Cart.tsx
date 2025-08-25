import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useEffect } from 'react';
import { useHomeServices } from '@/hooks/useHomeServices';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export default function CartPage() {
  const navigate = useNavigate();
  const { cartItems, formatCurrency, getCartTotal, updateCartItemQuantity, removeFromCart } = useHomeServices();

  useEffect(() => {
    document.title = 'Your Cart | eHomes Marketplace';
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-foreground mb-4">Your Cart</h1>
        {cartItems.length === 0 ? (
          <div className="text-muted-foreground">Your cart is empty. Browse the marketplace to add items.</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between border rounded-md p-4">
                  <div className="flex-1">
                    <div className="font-medium">{item.product?.name || 'Product'}</div>
                    <div className="text-sm text-muted-foreground">{formatCurrency((item.product?.discount_price || item.product?.price || 0))}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => updateCartItemQuantity(item.id, Math.max(1, item.quantity - 1))}>-</Button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <Button variant="outline" size="sm" onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}>+</Button>
                    <Button variant="destructive" size="sm" onClick={() => removeFromCart(item.id)}>Remove</Button>
                  </div>
                </div>
              ))}
            </div>
            <aside className="space-y-3">
              <div className="border rounded-md p-4">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(getCartTotal())}</span></div>
                <div className="flex justify-between text-muted-foreground text-sm mt-1"><span>VAT (7.5%)</span><span>{formatCurrency(getCartTotal() * 0.075)}</span></div>
                <div className="flex justify-between text-muted-foreground text-sm"><span>Delivery (est.)</span><span>{formatCurrency(2000)}</span></div>
                <div className="flex justify-between font-semibold mt-2"><span>Total</span><span>{formatCurrency(getCartTotal() * 1.075 + 2000)}</span></div>
                <p className="text-xs text-muted-foreground mt-2">Checkout requires login and a funded wallet. You can fund your wallet via Paystack/Flutterwave in Wallet.</p>
                <div className="mt-3 flex gap-2">
                  <Button className="bg-primary hover:bg-primary/90" onClick={() => navigate('/dashboard/user/wallet')}>Fund Wallet</Button>
                  <Button variant="outline" onClick={() => navigate('/dashboard/user/wallet')}>Proceed to Checkout</Button>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

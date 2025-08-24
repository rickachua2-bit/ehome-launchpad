import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useHomeServices, Product } from '@/hooks/useHomeServices';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, formatCurrency } = useHomeServices();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProduct() {
      if (!id) return;
      setLoading(true);
      const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
      if (!error && data) {
        // Fetch vendor for rating/name
        let vendor: any = undefined;
        if (data.vendor_id) {
          const { data: v } = await supabase.from('vendors').select('business_name,rating').eq('id', data.vendor_id).maybeSingle();
          vendor = v || undefined;
        }
        setProduct({ ...data, specifications: (data.specifications || {}) as any, vendor });
        document.title = `${data.name} | eHomes Marketplace`;
      }
      setLoading(false);
    }
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">Loading...</main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">Product not found.</main>
        <Footer />
      </div>
    );
  }

  const displayPrice = product.discount_price || product.price;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <article className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section>
            <div className="aspect-square rounded-lg overflow-hidden bg-muted">
              {product.images?.[0] ? (
                <img src={product.images[0]} alt={`${product.name} product image`} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl">🏠</div>
              )}
            </div>
          </section>

          <section>
            <h1 className="text-2xl font-bold text-foreground">{product.name}</h1>
            <div className="flex items-center gap-2 mt-2">
              {product.category?.name && <Badge variant="outline">{product.category.name}</Badge>}
              {product.is_featured && <Badge className="bg-primary">Featured</Badge>}
            </div>

            <div className="mt-4 text-3xl font-bold text-primary">{formatCurrency(displayPrice)}</div>
            {product.discount_price && product.discount_price < product.price && (
              <div className="text-sm text-muted-foreground line-through">{formatCurrency(product.price)}</div>
            )}

            {product.vendor && (
              <div className="mt-4 text-sm text-muted-foreground">
                Vendor: <span className="font-medium text-foreground">{product.vendor.business_name}</span>
                {product.vendor.rating > 0 && <span className="ml-2">• ⭐ {product.vendor.rating}</span>}
              </div>
            )}

            {product.description && (
              <p className="mt-4 text-foreground/90 whitespace-pre-line">{product.description}</p>
            )}

            <div className="mt-6 flex gap-3">
              <Button onClick={() => addToCart(product.id, 1)} className="bg-primary hover:bg-primary/90">Add to Cart</Button>
              <Button variant="outline" onClick={() => navigate('/marketplace')}>Back to Marketplace</Button>
            </div>

            {product.warranty_period && (
              <p className="mt-6 text-sm text-muted-foreground">Warranty: {product.warranty_period}</p>
            )}
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
}

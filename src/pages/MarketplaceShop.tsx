import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useEffect, useMemo, useState } from 'react';
import { useHomeServices } from '@/hooks/useHomeServices';
import { ProductCard } from '@/components/ProductCard';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const ALLOWED_CATEGORY_NAMES = [
  'Furniture',
  'Electronics & Appliances',
  'Kitchen & Dining',
  'Lighting & Electricals',
  'Bathroom & Plumbing',
  'Security & Safety',
  'Tools & DIY',
  'Interior Décor'
];

export default function MarketplaceShop() {
  const navigate = useNavigate();
  const { products, productCategories, fetchProducts, fetchProductCategories } = useHomeServices();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    document.title = 'Home & Living Marketplace | eHomes';
    fetchProductCategories();
  }, []);

  useEffect(() => {
    const categoryId = activeCategory === 'all' ? undefined : activeCategory;
    fetchProducts(categoryId, search);
  }, [activeCategory, search]);

  const filteredCategories = useMemo(() => {
    const allowed = productCategories.filter(c => ALLOWED_CATEGORY_NAMES.includes(c.name));
    return allowed;
  }, [productCategories]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Home & Living Marketplace</h1>
          <p className="text-muted-foreground mt-1">Shop furniture, appliances, décor, security and more. Browse publicly, checkout requires signup and wallet funding.</p>
          <link rel="canonical" href={`${window.location.origin}/marketplace`} />
        </header>

        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center mb-6">
          <div className="flex flex-wrap gap-2">
            <Badge
              variant={activeCategory === 'all' ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setActiveCategory('all')}
            >
              All
            </Badge>
            {filteredCategories.map(cat => (
              <Badge
                key={cat.id}
                variant={activeCategory === cat.id ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => setActiveCategory(cat.id)}
                title={cat.name}
              >
                {cat.name}
              </Badge>
            ))}
          </div>

          <div className="md:ml-auto w-full md:w-80">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search home products..."
              aria-label="Search products"
            />
          </div>
        </div>

        {products.length === 0 ? (
          <div className="text-center text-muted-foreground py-16">
            No products found. Try a different category or search.
          </div>
        ) : (
          <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} onViewDetails={() => navigate(`/product/${p.id}`)} />
            ))}
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

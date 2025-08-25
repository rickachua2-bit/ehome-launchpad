import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useEffect, useMemo, useState } from 'react';
import { useHomeServices } from '@/hooks/useHomeServices';
import { ProductCard } from '@/components/ProductCard';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';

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

interface FeaturedVendor {
  id: string;
  business_name: string;
  logo_url?: string | null;
  rating?: number | null;
  tier?: string | null;
}

export default function MarketplaceShop() {
  const navigate = useNavigate();
  const { products, productCategories, fetchProducts, fetchProductCategories } = useHomeServices();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(1000000);
  const [vendorTier, setVendorTier] = useState<'all' | 'tier_1_basic' | 'tier_2_verified' | 'tier_3_trusted'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price_low_high' | 'popularity'>('newest');
  const [featuredVendors, setFeaturedVendors] = useState<FeaturedVendor[]>([]);
  const [tierVendorIds, setTierVendorIds] = useState<string[]>([]);


  useEffect(() => {
    document.title = 'Home & Living Marketplace | eHomes';
    fetchProductCategories();
  }, []);

  useEffect(() => {
    const categoryId = activeCategory === 'all' ? undefined : activeCategory;
    fetchProducts(categoryId, search);
  }, [activeCategory, search]);

  // Fetch featured vendors (Tier 2 & Tier 3)
  useEffect(() => {
    const loadFeaturedVendors = async () => {
      const { data } = await supabase
        .from('vendors')
        .select('id, business_name, logo_url, rating, tier')
        .eq('is_active', true)
        .in('tier', ['tier_2_verified', 'tier_3_trusted'])
        .order('rating', { ascending: false })
        .limit(8);
      setFeaturedVendors(data as any || []);
    };
    loadFeaturedVendors();
  }, []);

  // Fetch vendor ids for selected tier (for filtering)
  useEffect(() => {
    const loadTierVendors = async () => {
      if (vendorTier === 'all') {
        setTierVendorIds([]);
        return;
      }
      const { data } = await supabase
        .from('vendors')
        .select('id')
        .eq('is_active', true)
        .eq('tier', vendorTier);
      setTierVendorIds((data || []).map((v: any) => v.id));
    };
    loadTierVendors();
  }, [vendorTier]);

  const filteredCategories = useMemo(() => {
    const allowed = productCategories.filter(c => ALLOWED_CATEGORY_NAMES.includes(c.name));
    return allowed;
  }, [productCategories]);

  const displayedProducts = useMemo(() => {
    let list = [...products];
    // Vendor tier filter
    if (vendorTier !== 'all' && tierVendorIds.length > 0) {
      list = list.filter(p => tierVendorIds.includes(p.vendor_id));
    }
    // Price range filter
    list = list.filter(p => {
      const price = p.discount_price || p.price;
      return price >= minPrice && price <= maxPrice;
    });
    // Sort
    if (sortBy === 'price_low_high') {
      list.sort((a, b) => (a.discount_price || a.price) - (b.discount_price || b.price));
    } else if (sortBy === 'popularity') {
      list.sort((a, b) => (b.total_sold || 0) - (a.total_sold || 0));
    } else {
      list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return list;
  }, [products, vendorTier, tierVendorIds, minPrice, maxPrice, sortBy]);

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

        {displayedProducts.length === 0 ? (
          <div className="text-center text-muted-foreground py-16">
            No products found. Try a different category or search.
          </div>
        ) : (
          <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {displayedProducts.map((p) => (
              <ProductCard key={p.id} product={p} onViewDetails={() => navigate(`/product/${p.id}`)} />
            ))}
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

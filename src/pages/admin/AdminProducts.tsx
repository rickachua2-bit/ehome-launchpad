import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface AdminProduct {
  id: string;
  name: string;
  price: number;
  vendor_id: string;
  is_available: boolean;
  is_featured: boolean;
  admin_approved: boolean;
  created_at: string;
}

export default function AdminProducts() {
  const { toast } = useToast();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'all'>('pending');

  const fetchProducts = async () => {
    setLoading(true);
    let query: any = (supabase
      .from('products') as any)
      .select('id,name,price,vendor_id,is_available,is_featured,admin_approved,created_at')
      .order('created_at', { ascending: false });


    if (filter === 'pending') query = query.eq('admin_approved', false);
    if (filter === 'approved') query = query.eq('admin_approved', true);
    if (search) query = query.ilike('name', `%${search}%`);

    const { data, error } = await query;
    if (error) {
      toast({ title: 'Error', description: 'Failed to load products', variant: 'destructive' });
    } else {
      setProducts((data as any) || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const approve = async (id: string) => {
    const { error } = await (supabase.from('products') as any).update({ admin_approved: true } as any).eq('id', id);
    if (error) return toast({ title: 'Error', description: 'Approve failed', variant: 'destructive' });
    toast({ title: 'Approved', description: 'Product approved successfully' });
    fetchProducts();
  };

  const reject = async (id: string) => {
    const { error } = await (supabase.from('products') as any).update({ is_available: false, admin_approved: false } as any).eq('id', id);
    if (error) return toast({ title: 'Error', description: 'Reject failed', variant: 'destructive' });
    toast({ title: 'Rejected', description: 'Product marked unavailable' });
    fetchProducts();
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">Marketplace Products</h1>
        <p className="text-muted-foreground">Approve or reject vendor-submitted products</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Moderation Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-3 mb-4">
            <div className="flex gap-2">
              <Button variant={filter === 'pending' ? 'default' : 'outline'} onClick={() => setFilter('pending')}>Pending</Button>
              <Button variant={filter === 'approved' ? 'default' : 'outline'} onClick={() => setFilter('approved')}>Approved</Button>
              <Button variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>All</Button>
            </div>
            <div className="md:ml-auto w-full md:w-80">
              <Input placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && fetchProducts()} />
            </div>
            <Button onClick={fetchProducts} disabled={loading}>{loading ? 'Loading...' : 'Refresh'}</Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>₦{p.price?.toLocaleString()}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{p.vendor_id?.slice(0, 8)}…</TableCell>
                  <TableCell className="space-x-2">
                    <Badge variant={p.admin_approved ? 'default' : 'secondary'}>{p.admin_approved ? 'Approved' : 'Pending'}</Badge>
                    <Badge variant={p.is_available ? 'outline' : 'secondary'}>{p.is_available ? 'Active' : 'Inactive'}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{new Date(p.created_at).toLocaleString()}</TableCell>
                  <TableCell className="space-x-2">
                    {!p.admin_approved && (
                      <Button size="sm" onClick={() => approve(p.id)}>Approve</Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => reject(p.id)}>Reject</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

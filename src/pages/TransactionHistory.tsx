import { useEffect, useState } from 'react';
import { TransactionHistoryModule } from '@/components/TransactionHistoryModule';
import { supabase } from '@/integrations/supabase/client';

const TransactionHistory = () => {
  const [userRole, setUserRole] = useState<'end_user' | 'agent' | 'developer' | 'super_admin'>('end_user');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUserRole = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: userRoles } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .single();

        if (userRoles?.role) {
          setUserRole(userRoles.role as any);
        }
      } catch (error) {
        console.error('Error fetching user role:', error);
      } finally {
        setLoading(false);
      }
    };

    getUserRole();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <TransactionHistoryModule userRole={userRole} />
    </div>
  );
};

export default TransactionHistory;
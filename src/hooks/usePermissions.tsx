import { useState, useEffect } from 'react';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { supabase } from '@/integrations/supabase/client';

export type ModuleType = 
  | 'users' | 'agents' | 'developers' | 'properties' | 'inspections'
  | 'escrow' | 'payments' | 'wallets' | 'commissions' | 'disputes'
  | 'contracts' | 'subscriptions' | 'settings' | 'content' | 'analytics'
  | 'notifications' | 'logistics' | 'insurance' | 'marketplace';

export type PermissionType = 'create' | 'read' | 'update' | 'delete';

interface Permission {
  module: ModuleType;
  permission: PermissionType;
}

export const usePermissions = () => {
  const { user } = useCustomAuth();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPermissions = async () => {
      if (!user || !user?.role) {
        setPermissions([]);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase.rpc('get_user_permissions', {
          _user_id: user.id
        });

        if (error) throw error;
        setPermissions(data || []);
      } catch (error) {
        console.error('Error fetching permissions:', error);
        setPermissions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPermissions();
  }, [user, user?.role]);

  const hasPermission = (module: ModuleType, permission: PermissionType): boolean => {
    return permissions.some(p => p.module === module && p.permission === permission);
  };

  const canRead = (module: ModuleType): boolean => hasPermission(module, 'read');
  const canCreate = (module: ModuleType): boolean => hasPermission(module, 'create');
  const canUpdate = (module: ModuleType): boolean => hasPermission(module, 'update');
  const canDelete = (module: ModuleType): boolean => hasPermission(module, 'delete');

  const getModulePermissions = (module: ModuleType): PermissionType[] => {
    return permissions
      .filter(p => p.module === module)
      .map(p => p.permission);
  };

  const getAccessibleModules = (): ModuleType[] => {
    const uniqueModules = new Set(permissions.map(p => p.module));
    return Array.from(uniqueModules);
  };

  const isFinanceAdmin = user?.role === 'finance_admin';
  const isPropertyAdmin = user?.role === 'property_admin';
  const isSupportAdmin = user?.role === 'support_admin';
  const isContentAdmin = user?.role === 'content_admin';
  const isSuperAdmin = user?.role === 'super_admin';
  const isSubAdmin = user?.role === 'sub_admin';
  const isAnyAdmin = ['super_admin', 'sub_admin', 'finance_admin', 'property_admin', 'support_admin', 'content_admin'].includes(user?.role || '');

  return {
    permissions,
    loading,
    hasPermission,
    canRead,
    canCreate,
    canUpdate,
    canDelete,
    getModulePermissions,
    getAccessibleModules,
    isFinanceAdmin,
    isPropertyAdmin,
    isSupportAdmin,
    isContentAdmin,
    isSuperAdmin,
    isSubAdmin,
    isAnyAdmin
  };
};
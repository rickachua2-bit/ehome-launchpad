import { useEffect } from 'react';
import { useUpdateAdminPassword } from '@/hooks/useUpdateAdminPassword';

export const AdminPasswordUpdater = () => {
  const { updatePassword, loading } = useUpdateAdminPassword();

  useEffect(() => {
    // Auto-update password for testing super admin
    const updateTestPassword = async () => {
      console.log('Updating test admin password...');
      await updatePassword({
        email: 'info@travsify.com',
        newPassword: '12345678'
      });
    };

    // Only run once
    updateTestPassword();
  }, []);

  if (loading) {
    return (
      <div className="fixed top-4 right-4 bg-background border rounded-lg p-4 shadow-lg">
        <p className="text-sm text-muted-foreground">Updating admin password...</p>
      </div>
    );
  }

  return null;
};
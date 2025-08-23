import { useEffect, useState } from 'react';
import { useUpdateAdminPassword } from '@/hooks/useUpdateAdminPassword';

export const AdminPasswordUpdater = () => {
  const { updatePassword, loading } = useUpdateAdminPassword();
  const [hasRun, setHasRun] = useState(false);

  useEffect(() => {
    // Auto-update password for testing super admin
    const updateTestPassword = async () => {
      if (hasRun) return; // Prevent multiple runs
      
      console.log('AdminPasswordUpdater: Starting password update...');
      setHasRun(true);
      
      try {
        const result = await updatePassword({
          email: 'abrahamsemovo@gmail.com',
          newPassword: '12345678'
        });
        console.log('AdminPasswordUpdater: Password update result:', result);
      } catch (error) {
        console.error('AdminPasswordUpdater: Password update error:', error);
      }
    };

    updateTestPassword();
  }, [updatePassword, hasRun]);

  console.log('AdminPasswordUpdater: Rendering, loading:', loading, 'hasRun:', hasRun);

  if (loading) {
    return (
      <div className="fixed top-4 right-4 bg-background border rounded-lg p-4 shadow-lg z-50">
        <p className="text-sm text-muted-foreground">Updating admin password...</p>
      </div>
    );
  }

  if (hasRun) {
    return (
      <div className="fixed top-4 right-4 bg-green-50 border border-green-200 rounded-lg p-4 shadow-lg z-50">
        <p className="text-sm text-green-700">Password update attempted</p>
      </div>
    );
  }

  return null;
};
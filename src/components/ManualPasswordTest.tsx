import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useUpdateAdminPassword } from '@/hooks/useUpdateAdminPassword';

export const ManualPasswordTest = () => {
  const { updatePassword, loading } = useUpdateAdminPassword();
  const [result, setResult] = useState<string>('');

  const handleUpdatePassword = async () => {
    console.log('ManualPasswordTest: Button clicked');
    setResult('Testing...');
    
    const result = await updatePassword({
      email: 'abrahamsemovo@gmail.com',
      newPassword: '12345678'
    });
    
    setResult(JSON.stringify(result, null, 2));
  };

  return (
    <div className="fixed bottom-4 right-4 bg-background border rounded-lg p-4 shadow-lg z-50 max-w-md">
      <h3 className="text-sm font-medium mb-2">Password Update Test</h3>
      <Button 
        onClick={handleUpdatePassword} 
        disabled={loading}
        size="sm"
        className="w-full mb-2"
      >
        {loading ? 'Updating...' : 'Update Password Manually'}
      </Button>
      {result && (
        <pre className="text-xs bg-muted p-2 rounded max-h-32 overflow-y-auto">
          {result}
        </pre>
      )}
    </div>
  );
};
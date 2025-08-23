import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const Logout = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const performLogout = async () => {
      try {
        // Clear session and tokens immediately
        await signOut();
        // Immediate redirect to homepage  
        navigate('/', { replace: true });
      } catch (error) {
        console.error('Logout error:', error);
        // Still redirect even if there's an error
        navigate('/', { replace: true });
      }
    };

    performLogout();
  }, [signOut, navigate]);

  // Return null since we redirect immediately
  return null;
};

export default Logout;
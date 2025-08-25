import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import bcrypt from 'bcryptjs';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  phone?: string;
  preferred_location?: string;
  company_name?: string;
  registration_number?: string;
  business_type?: string;
  fleet_size?: number;
  vehicle_types?: string[];
  invite_code?: string;
  is_company_verified?: boolean;
}

interface RoleSpecificData {
  phone?: string;
  preferred_location?: string;
  company_name?: string;
  registration_number?: string;
  business_type?: string;
  fleet_size?: number;
  vehicle_types?: string[];
  invite_code?: string;
}

interface CustomAuthContextType {
  user: User | null;
  session: string | null;
  loading: boolean;
  signUp: (name: string, email: string, password: string, role: string, roleData?: RoleSpecificData) => Promise<{ success: boolean; error?: string; requiresOTP?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string; requiresOTP?: boolean }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string; requiresOTP?: boolean }>;
  verifyOTP: (email: string, otpCode: string, purpose: string) => Promise<{ success: boolean; error?: string; user?: User }>;
  generateOTP: (email: string, purpose: string, userId?: string) => Promise<{ success: boolean; error?: string }>;
  isAuthorized: (allowedRoles: string[]) => boolean;
}

const CustomAuthContext = createContext<CustomAuthContextType | null>(null);

interface CustomAuthProviderProps {
  children: ReactNode;
}

export const CustomAuthProvider = ({ children }: CustomAuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    const checkSession = async () => {
      const sessionToken = localStorage.getItem('auth_session_token');
      if (sessionToken) {
        try {
          // Verify session and get user data
          const { data: sessionData, error } = await supabase
            .from('user_sessions')
            .select(`
              user_id,
              expires_at,
              users (
                id,
                name,
                email,
                role,
                is_verified,
                is_active,
                created_at,
                updated_at
              )
            `)
            .eq('session_token', sessionToken)
            .gt('expires_at', new Date().toISOString())
            .single();

          if (!error && sessionData?.users) {
            setUser(sessionData.users as User);
            setSession(sessionToken);
            
            // Update last accessed time
            await supabase
              .from('user_sessions')
              .update({ last_accessed_at: new Date().toISOString() })
              .eq('session_token', sessionToken);
          } else {
            localStorage.removeItem('auth_session_token');
          }
        } catch (error) {
          console.error('Session check error:', error);
          localStorage.removeItem('auth_session_token');
        }
      }
      setLoading(false);
    };

    checkSession();
  }, []);

  const hashPassword = async (password: string): Promise<string> => {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  };

  const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
    return await bcrypt.compare(password, hash);
  };

  const generateSessionToken = (): string => {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  };

  const signUp = async (name: string, email: string, password: string, role: string = 'end_user', roleData?: RoleSpecificData) => {
    try {
      // Call secure backend signup API
      const { data, error } = await supabase.functions.invoke('auth-signup', {
        body: {
          name,
          email,
          password,
          role,
          ...roleData
        }
      });

      if (error) {
        console.error('Signup error:', error);
        // Parse the actual error message from the response body
        let errorMessage = 'Signup failed';
        
        // Try to get the error from the function's response body
        if (error.context?.body) {
          try {
            const errorBody = typeof error.context.body === 'string' 
              ? JSON.parse(error.context.body) 
              : error.context.body;
            errorMessage = errorBody.error || errorMessage;
          } catch (parseError) {
            console.error('Error parsing response body:', parseError);
          }
        } else {
          errorMessage = error.message || errorMessage;
        }
        
        return { success: false, error: errorMessage };
      }

      if (!data.success) {
        return { success: false, error: data.error || 'Signup failed' };
      }

      return { 
        success: true, 
        requiresOTP: true,
        message: data.message
      };
    } catch (error: any) {
      return { success: false, error: error.message || 'Signup failed' };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      // Call secure backend login API
      const { data, error } = await supabase.functions.invoke('auth-login', {
        body: {
          email,
          password
        }
      });

      if (error) {
        console.error('Login error:', error);
        // Parse the actual error message from the response body
        let errorMessage = 'Login failed';
        
        // Try to get the error from the function's response body
        if (error.context?.body) {
          try {
            const errorBody = typeof error.context.body === 'string' 
              ? JSON.parse(error.context.body) 
              : error.context.body;
            errorMessage = errorBody.error || errorMessage;
          } catch (parseError) {
            console.error('Error parsing response body:', parseError);
          }
        } else {
          errorMessage = error.message || errorMessage;
        }
        
        return { success: false, error: errorMessage };
      }

      if (!data.success) {
        return { success: false, error: data.error || 'Login failed' };
      }

      if (data.requiresOTP) {
        return { 
          success: true, 
          requiresOTP: true,
          message: data.message
        };
      } else {
        // Direct login without OTP - create session
        await createUserSession(data.user);
        return { success: true };
      }
    } catch (error: any) {
      return { success: false, error: error.message || 'Login failed' };
    }
  };

  const createUserSession = async (userData: User) => {
    const sessionToken = generateSessionToken();
    const expiresAt = new Date();
    
    // Get session expiry from settings
    const { data: authSettings } = await supabase
      .from('custom_auth_settings')
      .select('session_expiry_days')
      .single();
    
    expiresAt.setDate(expiresAt.getDate() + (authSettings?.session_expiry_days || 30));

    // Create session in database
    await supabase
      .from('user_sessions')
      .insert({
        user_id: userData.id,
        session_token: sessionToken,
        expires_at: expiresAt.toISOString()
      });

    // Store session token
    localStorage.setItem('auth_session_token', sessionToken);
    setUser(userData);
    setSession(sessionToken);
  };

  const signOut = async () => {
    try {
      const sessionToken = localStorage.getItem('auth_session_token');
      
      if (sessionToken) {
        // Remove session from database
        await supabase
          .from('user_sessions')
          .delete()
          .eq('session_token', sessionToken);
      }
      
      // Clear local state
      localStorage.removeItem('auth_session_token');
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      // Call secure backend forgot password API
      const { data, error } = await supabase.functions.invoke('auth-forgot-password', {
        body: {
          email
        }
      });

      if (error) {
        console.error('Password reset error:', error);
        // Parse the actual error message from the response body
        let errorMessage = 'Password reset failed';
        
        // Try to get the error from the function's response body
        if (error.context?.body) {
          try {
            const errorBody = typeof error.context.body === 'string' 
              ? JSON.parse(error.context.body) 
              : error.context.body;
            errorMessage = errorBody.error || errorMessage;
          } catch (parseError) {
            console.error('Error parsing response body:', parseError);
          }
        } else {
          errorMessage = error.message || errorMessage;
        }
        
        return { success: false, error: errorMessage };
      }

      if (!data.success) {
        return { success: false, error: data.error || 'Password reset failed' };
      }

      return { 
        success: true, 
        requiresOTP: true,
        message: data.message
      };
    } catch (error: any) {
      return { success: false, error: error.message || 'Password reset failed' };
    }
  };

  const generateOTP = async (email: string, purpose: string, userId?: string) => {
    try {
      // Generate 6-digit OTP
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Get OTP settings
      const { data: authSettings } = await supabase
        .from('custom_auth_settings')
        .select('otp_expiry_minutes, max_otp_attempts')
        .single();

      const expiryMinutes = authSettings?.otp_expiry_minutes || 10;
      const maxAttempts = authSettings?.max_otp_attempts || 5;
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + expiryMinutes);

      // Store OTP in database
      const { error: otpError } = await supabase
        .from('otp_codes')
        .insert({
          user_id: userId || null,
          email: email.toLowerCase(),
          otp_code: otpCode,
          purpose,
          expires_at: expiresAt.toISOString(),
          max_attempts: maxAttempts
        });

      if (otpError) {
        return { success: false, error: otpError.message };
      }

      // Send OTP via Custom SMTP
      const { error: emailError } = await supabase.functions.invoke('otp-smtp-sender', {
        body: {
          email: email.toLowerCase(),
          purpose,
          user_id: userId || null
        }
      });

      if (emailError) {
        return { success: false, error: 'Failed to send OTP email' };
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Failed to generate OTP' };
    }
  };

  const verifyOTP = async (email: string, otpCode: string, purpose: string) => {
    try {
      // Call secure backend OTP verification API
      const { data, error } = await supabase.functions.invoke('auth-verify-otp', {
        body: {
          email,
          otp_code: otpCode,
          purpose
        }
      });

      if (error) {
        return { success: false, error: error.message || 'OTP verification failed' };
      }

      if (!data.success) {
        return { success: false, error: data.error || 'OTP verification failed' };
      }

      // Handle different purposes
      if (purpose === 'signup' || purpose === 'login') {
        if (data.user) {
          // Create session for the verified user
          await createUserSession(data.user);
          return { success: true, user: data.user };
        }
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'OTP verification failed' };
    }
  };

  const isAuthorized = (allowedRoles: string[]): boolean => {
    if (!user) return false;
    return allowedRoles.includes(user.role);
  };

  const value = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
    verifyOTP,
    generateOTP,
    isAuthorized
  };

  return (
    <CustomAuthContext.Provider value={value}>
      {children}
    </CustomAuthContext.Provider>
  );
};

export const useCustomAuth = () => {
  const context = useContext(CustomAuthContext);
  if (!context) {
    throw new Error('useCustomAuth must be used within a CustomAuthProvider');
  }
  return context;
};
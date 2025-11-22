import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import bcrypt from 'bcryptjs';
import { useDeviceManagement } from './useDeviceManagement';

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
  signUp: (name: string, email: string, password: string, role: string, roleData?: RoleSpecificData) => Promise<{ success: boolean; error?: string; requiresOTP?: boolean; status?: string; message?: string; redirect?: string; email?: string; user_id?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string; requiresOTP?: boolean; message?: string; deviceInfo?: any; redirect?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string; requiresOTP?: boolean; message?: string }>;
  verifyOTP: (email: string, otpCode: string, purpose: string) => Promise<{ success: boolean; error?: string; user?: User; remainingAttempts?: number; expired?: boolean; maxAttemptsExceeded?: boolean }>;
  generateOTP: (email: string, purpose: string, userId?: string) => Promise<{ success: boolean; error?: string }>;
  resendOTP: (email: string, purpose: string) => Promise<{ success: boolean; error?: string; message?: string; expires_in?: number }>;
  isAuthorized: (allowedRoles: string[]) => boolean;
  // Device management methods
  trustCurrentDevice: (userId: string) => Promise<boolean>;
  fetchUserDevices: (userId: string) => Promise<void>;
  removeDevice: (userId: string, deviceId: string) => Promise<boolean>;
  getCurrentDeviceId: () => string;
  trustedDevices: any[];
  deviceLoading: boolean;
}

const CustomAuthContext = createContext<CustomAuthContextType | null>(null);

interface CustomAuthProviderProps {
  children: ReactNode;
}

export const CustomAuthProvider = ({ children }: CustomAuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  const {
    loading: deviceLoading,
    devices: trustedDevices,
    registerDevice,
    checkDeviceTrust,
    trustCurrentDevice,
    removeDevice,
    fetchUserDevices,
    getCurrentDeviceId
  } = useDeviceManagement();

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
      console.log('🔄 Starting signup process...', { name, email, role });
      
      const requestBody = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        ...roleData
      };

      console.log('📤 Invoking auth-signup function with:', {
        ...requestBody,
        password: '[HIDDEN]'
      });
      
      // Add timeout to the function call
      const signupPromise = supabase.functions.invoke('auth-signup', {
        body: requestBody
      });
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout. The server took too long to respond. Please try again.')), 30000)
      );
      
      const { data, error } = await Promise.race([signupPromise, timeoutPromise]) as any;

      if (error) {
        console.error('❌ Signup invoke error:', error);
        return { 
          success: false, 
          error: error.message || 'Unable to connect to server. Please check your internet connection and try again.' 
        };
      }

      if (!data) {
        console.error('❌ No data received from signup function');
        return { 
          success: false, 
          error: 'No response from server. Please try again or contact support if the problem persists.' 
        };
      }

      console.log('📨 Signup response received:', data);

      // Handle both success and failure cases
      if (!data.success) {
        console.error('❌ Signup failed:', data.error);
        return { 
          success: false, 
          error: data.error || 'Failed to create account. Please try again.' 
        };
      }

      console.log('✅ Signup successful!');
      return { 
        success: true, 
        requiresOTP: data.requiresOTP || true,
        status: data.status || 'success',
        message: data.message || 'Account created successfully! Please check your email for verification.',
        redirect: data.redirect || '/verify-otp',
        email: data.email || email,
        user_id: data.user_id
      };
    } catch (error: any) {
      console.error('❌ Signup exception:', error);
      return { 
        success: false, 
        error: error.message || 'An unexpected error occurred. Please try again.' 
      };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      // Call secure backend login API (which will handle device registration internally)
      const { data, error } = await supabase.functions.invoke('auth-login', {
        body: {
          email,
          password
        }
      });

      if (error) {
        console.error('Login invoke error:', error);
        return { success: false, error: error.message || 'Login failed' };
      }

      // Now data should always exist since we return 200 status codes
      if (!data.success || !data.user) {
        return { success: false, error: data?.error || 'Login failed' };
      }

      const user = data.user as User;

      // Super admin can bypass OTP (for platform management and configuration)
      if (user.role === 'super_admin') {
        await createUserSession(user);
        return { success: true, redirect: '/admin' };
      }

      // For all other roles, OTP is mandatory on every login
      return {
        success: true,
        requiresOTP: true,
        message: data.message
      };
    } catch (error: any) {
      console.error('Login error:', error);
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
        console.error('Password reset invoke error:', error);
        return { success: false, error: error.message || 'Password reset failed' };
      }

      // Now data should always exist since we return 200 status codes
      if (!data.success) {
        return { success: false, error: data.error || 'Password reset failed' };
      }

      return { 
        success: true, 
        requiresOTP: data.requiresOTP || true,
        message: data.message
      };
    } catch (error: any) {
      console.error('Password reset error:', error);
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

      // Handle expired flow (backend will auto-resend)
      if (data?.status === 'expired') {
        return { success: false, error: data.message, expired: true, ...(data || {}) } as any;
      }

      if (!data.success) {
        return {
          success: false,
          error: data.error || 'OTP verification failed',
          remainingAttempts: data.remaining_attempts,
          expired: data.expired,
          maxAttemptsExceeded: data.max_attempts_exceeded
        };
      }

      // For login & signup, make sure we ALWAYS end up with a valid user + session
      if (purpose === 'signup' || purpose === 'login') {
        let userData = data.user as User | undefined;

        // If backend did not return the user, fetch it by email
        if (!userData) {
          const { data: userRow, error: userFetchError } = await supabase
            .from('users')
            .select(`
              id,
              name,
              email,
              role,
              is_verified,
              is_active,
              created_at,
              updated_at,
              phone,
              preferred_location,
              company_name,
              registration_number,
              business_type,
              fleet_size,
              vehicle_types,
              invite_code,
              is_company_verified
            `)
            .eq('email', email.toLowerCase())
            .single();

          if (userFetchError || !userRow) {
            console.error('Failed to load user after OTP verification:', userFetchError);
            return { success: false, error: 'Verification succeeded but user account could not be loaded. Please log in again.' };
          }

          userData = userRow as User;
        }

        // Create our custom session
        await createUserSession(userData);

        // Trust the device after successful OTP verification on login
        if (purpose === 'login') {
          await trustCurrentDevice(userData.id);
        }

        // Role-based redirect
        let redirectPath = '/dashboard/user';
        if (userData.role === 'agent') {
          redirectPath = '/dashboard/agent';
        } else if (userData.role === 'developer') {
          redirectPath = '/dashboard/developer';
        } else if (userData.role === 'vendor') {
          redirectPath = '/dashboard/vendor';
        } else if (userData.role === 'logistics_provider') {
          redirectPath = '/dashboard/logistics';
        } else if (userData.role === 'super_admin' || userData.role === 'admin') {
          redirectPath = '/admin';
        }

        return { success: true, user: userData, redirect: redirectPath };
      }

      // Non-auth OTP flows (e.g. password reset) just report success
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'OTP verification failed' };
    }
  };

  const resendOTP = async (email: string, purpose: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('auth-resend-otp', {
        body: {
          email: email.toLowerCase(),
          purpose
        }
      });

      if (error) {
        return { success: false, error: error.message || 'Failed to resend OTP' };
      }

      if (!data.success) {
        return { success: false, error: data.error || 'Failed to resend OTP' };
      }

      return { 
        success: true, 
        message: data.message,
        expires_in: data.expires_in
      };
    } catch (error: any) {
      return { success: false, error: error.message || 'Failed to resend OTP' };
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
    resendOTP,
    isAuthorized,
    // Device management methods
    trustCurrentDevice,
    fetchUserDevices,
    removeDevice,
    getCurrentDeviceId,
    trustedDevices,
    deviceLoading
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
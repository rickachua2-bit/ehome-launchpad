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
  verifyOTP: (email: string, otpCode: string, purpose: string) => Promise<{ success: boolean; error?: string; user?: User }>;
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
      console.log('🔄 Invoking auth-signup function...');
      
      // Add timeout to the function call
      const signupPromise = supabase.functions.invoke('auth-signup', {
        body: {
          name,
          email,
          password,
          role,
          ...roleData
        }
      });
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Signup request timeout. Please try again.')), 30000)
      );
      
      const { data, error } = await Promise.race([signupPromise, timeoutPromise]) as any;

      if (error) {
        console.error('Signup invoke error:', error);
        return { success: false, error: error.message || 'Signup failed' };
      }

      if (!data) {
        console.error('No data received from signup function');
        return { success: false, error: 'No response from server. Please try again.' };
      }

      console.log('📨 Signup response received:', data);

      // Handle both success and failure cases
      if (!data.success) {
        return { success: false, error: data.error || 'Signup failed' };
      }

      return { 
        success: true, 
        requiresOTP: data.requiresOTP || true,
        status: data.status || 'success',
        message: data.message || 'Account created successfully',
        redirect: data.redirect || '/verify-otp',
        email: data.email || email,
        user_id: data.user_id
      };
    } catch (error: any) {
      console.error('Signup error:', error);
      return { 
        success: false, 
        error: error.message || 'Network error. Please check your connection and try again.' 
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
        
        // Auto-create logistics profile if user is logistics_provider
        if (data.user.role === 'logistics_provider') {
          try {
            // First establish auth session for Supabase client
            await supabase.auth.setSession({
              access_token: data.access_token || '',
              refresh_token: data.refresh_token || ''
            });
            
            // Check if profile already exists
            const { data: existingProfile, error: fetchError } = await supabase
              .from('logistics_users')
              .select('id')
              .eq('user_id', data.user.id)
              .maybeSingle();

            if (fetchError && fetchError.code !== 'PGRST116') {
              console.error('Error checking logistics profile:', fetchError);
            }

            // Create profile if it doesn't exist
            if (!existingProfile) {
              const { error: insertError } = await supabase
                .from('logistics_users')
                .insert({
                  user_id: data.user.id,
                  tier: 1,
                  status: 'active',
                  wallet_balance: 0,
                  vehicles_allowed: 2
                });

              if (insertError) {
                console.error('Error creating logistics profile:', insertError);
                // Don't fail the login process for profile creation errors
              }
            }
          } catch (error) {
            console.error('Unexpected error creating logistics profile:', error);
            // Don't fail the login process for profile creation errors
          }
        }
        
        // Role-based redirect for direct login
        let redirectPath = '/dashboard/user';
        if (data.user.role === 'agent') {
          redirectPath = '/dashboard/agent';
        } else if (data.user.role === 'developer') {
          redirectPath = '/dashboard/developer';
        } else if (data.user.role === 'vendor') {
          redirectPath = '/dashboard/vendor';
        } else if (data.user.role === 'logistics_provider') {
          redirectPath = '/dashboard/logistics';
        } else if (data.user.role === 'super_admin' || data.user.role === 'admin') {
          redirectPath = '/admin';
        }
        
        return { success: true, redirect: redirectPath };
      }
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
        return { success: false, error: data.message, ...(data || {}) } as any;
      }

      if (!data.success) {
        return { success: false, error: data.error || 'OTP verification failed' };
      }

      // Handle different purposes
      if (purpose === 'signup' || purpose === 'login') {
        if (data.user) {
          // Create session for the verified user
          await createUserSession(data.user);
          
          // Auto-create logistics profile if user is logistics_provider
          if (data.user.role === 'logistics_provider') {
            try {
              // First establish auth session for Supabase client
              if (data.access_token && data.refresh_token) {
                await supabase.auth.setSession({
                  access_token: data.access_token,
                  refresh_token: data.refresh_token
                });
              }
              
              // Check if profile already exists
              const { data: existingProfile, error: fetchError } = await supabase
                .from('logistics_users')
                .select('id')
                .eq('user_id', data.user.id)
                .maybeSingle();

              if (fetchError && fetchError.code !== 'PGRST116') {
                console.error('Error checking logistics profile:', fetchError);
              }

              // Create profile if it doesn't exist
              if (!existingProfile) {
                const { error: insertError } = await supabase
                  .from('logistics_users')
                  .insert({
                    user_id: data.user.id,
                    tier: 1,
                    status: 'active',
                    wallet_balance: 0,
                    vehicles_allowed: 2
                  });

                if (insertError) {
                  console.error('Error creating logistics profile:', insertError);
                  // Don't fail the login process for profile creation errors
                }
              }
            } catch (error) {
              console.error('Unexpected error creating logistics profile:', error);
              // Don't fail the login process for profile creation errors
            }
          }
          
          // Trust the device after successful OTP verification
          if (purpose === 'login') {
            await trustCurrentDevice(data.user.id);
          }
          
          // Role-based redirect
          let redirectPath = '/dashboard/user';
          if (data.user.role === 'agent') {
            redirectPath = '/dashboard/agent';
          } else if (data.user.role === 'developer') {
            redirectPath = '/dashboard/developer';
          } else if (data.user.role === 'vendor') {
            redirectPath = '/dashboard/vendor';
          } else if (data.user.role === 'logistics_provider') {
            redirectPath = '/dashboard/logistics';
          } else if (data.user.role === 'super_admin' || data.user.role === 'admin') {
            redirectPath = '/admin';
          }
          
          return { success: true, user: data.user, redirect: redirectPath };
        }
      }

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
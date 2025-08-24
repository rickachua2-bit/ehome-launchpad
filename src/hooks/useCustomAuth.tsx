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
      // Check if user already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('email')
        .eq('email', email.toLowerCase())
        .single();

      if (existingUser) {
        return { success: false, error: 'User with this email already exists' };
      }

      // Hash password
      const passwordHash = await hashPassword(password);

      // Prepare user data with role-specific fields
      const userData: any = {
        name,
        email: email.toLowerCase(),
        password_hash: passwordHash,
        role: role,
        is_verified: false,
        is_active: true,
        ...roleData
      };

      // Create user
      const { data: newUser, error: userError } = await supabase
        .from('users')
        .insert(userData)
        .select()
        .single();

      if (userError) {
        return { success: false, error: userError.message };
      }

      // Generate and send OTP for email verification
      const otpResult = await generateOTP(email, 'signup', newUser.id);
      
      return { 
        success: true, 
        requiresOTP: true,
        error: otpResult.success ? undefined : otpResult.error
      };
    } catch (error: any) {
      return { success: false, error: error.message || 'Signup failed' };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      // Get user by email
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('email', email.toLowerCase())
        .single();

      if (userError || !userData) {
        return { success: false, error: 'Invalid email or password' };
      }

      if (!userData.is_active) {
        return { success: false, error: 'Account is deactivated' };
      }

      // Verify password
      const isValidPassword = await verifyPassword(password, userData.password_hash);
      
      if (!isValidPassword) {
        return { success: false, error: 'Invalid email or password' };
      }

      // Check if OTP is required for login
      const { data: authSettings } = await supabase
        .from('custom_auth_settings')
        .select('login_otp_enabled')
        .single();

      if (authSettings?.login_otp_enabled) {
        // Generate and send OTP
        const otpResult = await generateOTP(email, 'login', userData.id);
        
        return { 
          success: true, 
          requiresOTP: true,
          error: otpResult.success ? undefined : otpResult.error
        };
      } else {
        // Direct login without OTP
        await createUserSession(userData);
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
      // Check if user exists
      const { data: userData } = await supabase
        .from('users')
        .select('id')
        .eq('email', email.toLowerCase())
        .single();

      if (!userData) {
        return { success: false, error: 'No account found with this email' };
      }

      // Generate and send OTP for password reset
      const otpResult = await generateOTP(email, 'password_reset', userData.id);
      
      return { 
        success: true, 
        requiresOTP: true,
        error: otpResult.success ? undefined : otpResult.error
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
      // Get OTP record
      const { data: otpData, error: otpError } = await supabase
        .from('otp_codes')
        .select('*')
        .eq('email', email.toLowerCase())
        .eq('purpose', purpose)
        .eq('is_used', false)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (otpError || !otpData) {
        return { success: false, error: 'Invalid or expired OTP' };
      }

      // Check attempts
      if (otpData.attempts >= otpData.max_attempts) {
        return { success: false, error: 'Maximum OTP attempts exceeded' };
      }

      // Verify OTP code
      if (otpData.otp_code !== otpCode) {
        // Increment attempts
        await supabase
          .from('otp_codes')
          .update({ attempts: otpData.attempts + 1 })
          .eq('id', otpData.id);

        return { success: false, error: 'Invalid OTP code' };
      }

      // Mark OTP as used
      await supabase
        .from('otp_codes')
        .update({ is_used: true })
        .eq('id', otpData.id);

      // Handle different purposes
      if (purpose === 'signup' || purpose === 'login') {
        // Get user data
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('email', email.toLowerCase())
          .single();

        if (userError || !userData) {
          return { success: false, error: 'User not found' };
        }

        if (purpose === 'signup') {
          // Mark user as verified
          await supabase
            .from('users')
            .update({ is_verified: true })
            .eq('id', userData.id);

          userData.is_verified = true;
          
          // Trigger automated verification for business roles
          if (['agent', 'developer', 'vendor', 'logistics_provider'].includes(userData.role)) {
            try {
              console.log(`Triggering automated verification for user ${userData.id}`);
              const { error: verificationError } = await supabase.functions.invoke('automated-document-verification', {
                body: { 
                  userId: userData.id,
                  triggerAutoVerification: true
                }
              });
              
              if (verificationError) {
                console.error('Failed to trigger automated verification:', verificationError);
                // Don't fail the OTP process if verification fails
              } else {
                console.log('Automated verification triggered successfully');
              }
            } catch (verificationError) {
              console.error('Exception during automated verification:', verificationError);
              // Don't fail the OTP process if verification fails
            }
          }
        }

        // Create session
        await createUserSession(userData);

        // Send tier notification for successful signup
        if (purpose === 'signup') {
          try {
            await supabase.functions.invoke('kyc-tier-notifications', {
              body: {
                user_id: userData.id,
                notification_type: 'upgrade_pending',
                new_tier: userData.role === 'end_user' ? 'tier_1_basic' : 
                         userData.role === 'vendor' ? 'tier_2_business_lite' : 'tier_3_verified_business'
              }
            });
          } catch (notificationError) {
            console.error('Failed to send tier notification:', notificationError);
            // Don't fail the process if notification fails
          }
        }
        
        return { success: true, user: userData };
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
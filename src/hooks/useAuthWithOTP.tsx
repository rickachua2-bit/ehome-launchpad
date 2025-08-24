import { useState, useEffect, createContext, useContext } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useOTP } from './useOTP';

type UserRole = 'super_admin' | 'sub_admin' | 'admin' | 'finance_admin' | 'property_admin' | 'support_admin' | 'content_admin' | 'agent' | 'developer' | 'vendor' | 'logistics_provider' | 'end_user';

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  phone?: string;
  primary_role: UserRole;
  is_verified: boolean;
  is_active: boolean;
  avatar_url?: string;
  bio?: string;
  last_login_at?: string;
}

interface AuthWithOTPContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  userRole: UserRole | null;
  loading: boolean;
  otpRequired: boolean;
  otpPurpose: string | null;
  otpEmail: string | null;
  tempUserId: string | null;
  signIn: (email: string, password: string) => Promise<{ error: any; otpRequired?: boolean }>;
  signUp: (email: string, password: string, userData?: any) => Promise<{ error: any; otpRequired?: boolean }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: any; otpRequired?: boolean }>;
  verifyOTPAndComplete: (otpCode: string) => Promise<{ error: any }>;
  isAuthorized: (allowedRoles: string[]) => boolean;
  signInWithGoogle: () => Promise<{ error: any }>;
  clearOTPState: () => void;
}

const AuthWithOTPContext = createContext<AuthWithOTPContextType | undefined>(undefined);

export const AuthWithOTPProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [otpRequired, setOtpRequired] = useState(false);
  const [otpPurpose, setOtpPurpose] = useState<string | null>(null);
  const [otpEmail, setOtpEmail] = useState<string | null>(null);
  const [tempUserId, setTempUserId] = useState<string | null>(null);
  const { toast } = useToast();
  const { isOTPEnabled, generateOTP, verifyOTP } = useOTP();

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data: profileData, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        return null;
      }

      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      const role = roleData?.role || 'end_user';
      
      return {
        ...profileData,
        primary_role: role
      } as Profile;
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session);
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Defer profile fetching to avoid auth state change conflicts
          setTimeout(async () => {
            const profileData = await fetchUserProfile(session.user.id);
            if (profileData) {
              setProfile(profileData);
              setUserRole(profileData.primary_role);
              
              // Show role-specific welcome message based on role
              if (event === 'SIGNED_IN') {
                switch (profileData.primary_role) {
                  case 'super_admin':
                    toast({
                      title: "Login Successful",
                      description: "Welcome to eHomes Super Admin.",
                    });
                    break;
                  case 'sub_admin':
                    toast({
                      title: "Login Successful", 
                      description: "You are logged in as Sub-Admin with limited permissions.",
                    });
                    break;
                  case 'finance_admin':
                    toast({
                      title: "Login Successful",
                      description: "Login successful. You have Finance-level permissions.",
                    });
                    break;
                  case 'property_admin':
                    toast({
                      title: "Login Successful",
                      description: "Login successful. You have Property Management permissions.",
                    });
                    break;
                  case 'support_admin':
                    toast({
                      title: "Login Successful",
                      description: "Login successful. You have Support-level permissions.",
                    });
                    break;
                  case 'content_admin':
                    toast({
                      title: "Login Successful",
                      description: "Login successful. You have Content Management permissions.",
                    });
                    break;
                  default:
                    toast({
                      title: "Login Successful",
                      description: "Welcome back!",
                    });
                }
              }
              
              // Update last login time
              await supabase
                .from('profiles')
                .update({ last_login_at: new Date().toISOString() })
                .eq('user_id', session.user.id);
            }
          }, 0);
        } else {
          setProfile(null);
          setUserRole(null);
        }
        
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        const profileData = await fetchUserProfile(session.user.id);
        if (profileData) {
          setProfile(profileData);
          setUserRole(profileData.primary_role);
        }
      }
      
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const clearOTPState = () => {
    setOtpRequired(false);
    setOtpPurpose(null);
    setOtpEmail(null);
    setTempUserId(null);
  };

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      // Check if OTP is enabled for login
      if (!isOTPEnabled('login')) {
        // Standard login without OTP
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          toast({
            title: "Login Failed",
            description: error.message,
            variant: "destructive",
          });
        }
        
        return { error };
      }

      // First validate credentials without signing in
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast({
          title: "Login Failed",
          description: error.message,
          variant: "destructive",
        });
        return { error };
      }

      // Credentials are valid, now sign out and require OTP
      await supabase.auth.signOut();

      // Generate OTP for login
      const otpResult = await generateOTP({
        email,
        purpose: 'login'
      });

      if (!otpResult.success) {
        return { error: { message: otpResult.error } };
      }

      // Set OTP required state
      setOtpRequired(true);
      setOtpPurpose('login');
      setOtpEmail(email);
      setTempUserId(null);

      toast({
        title: "Verification Required",
        description: "Please check your email for the verification code to complete login.",
      });

      return { error: null, otpRequired: true };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, userData: any = {}) => {
    setLoading(true);
    try {
      // Check if OTP is enabled for signup
      if (!isOTPEnabled('signup')) {
        // Standard signup without OTP
        const redirectUrl = `${window.location.origin}/`;
        
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: redirectUrl,
            data: {
              full_name: userData.full_name || '',
              phone: userData.phone || '',
              role: userData.role || 'end_user',
            }
          }
        });

        if (error) {
          toast({
            title: "Signup Failed",
            description: error.message,
            variant: "destructive",
          });
        } else {
          toast({
            title: "Account Created",
            description: "Please check your email to verify your account.",
          });
        }
        
        return { error };
      }

      // Create user with email confirmation disabled (we'll verify with OTP)
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: userData.full_name || '',
            phone: userData.phone || '',
            role: userData.role || 'end_user',
          }
        }
      });

      if (error) {
        toast({
          title: "Signup Failed",
          description: error.message,
          variant: "destructive",
        });
        return { error };
      }

      // Generate OTP for signup verification
      const otpResult = await generateOTP({
        email,
        purpose: 'signup',
        user_id: data.user?.id
      });

      if (!otpResult.success) {
        return { error: { message: otpResult.error } };
      }

      // Set OTP required state
      setOtpRequired(true);
      setOtpPurpose('signup');
      setOtpEmail(email);
      setTempUserId(data.user?.id || null);

      return { error: null, otpRequired: true };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      // Check if OTP is enabled for password reset
      if (!isOTPEnabled('password_reset')) {
        // Standard password reset
        const redirectUrl = `${window.location.origin}/auth`;
        
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: redirectUrl,
        });

        if (error) {
          toast({
            title: "Error",
            description: error.message,
            variant: "destructive",
          });
        } else {
          toast({
            title: "Reset Link Sent",
            description: "Check your email for the password reset link.",
          });
        }
        
        return { error };
      }

      // Generate OTP for password reset
      const otpResult = await generateOTP({
        email,
        purpose: 'password_reset'
      });

      if (!otpResult.success) {
        return { error: { message: otpResult.error } };
      }

      // Set OTP required state
      setOtpRequired(true);
      setOtpPurpose('password_reset');
      setOtpEmail(email);

      toast({
        title: "Verification Required",
        description: "Please check your email for the verification code to reset your password.",
      });

      return { error: null, otpRequired: true };
    } catch (error: any) {
      return { error };
    }
  };

  const verifyOTPAndComplete = async (otpCode: string) => {
    if (!otpEmail || !otpPurpose) {
      return { error: { message: 'OTP session expired' } };
    }

    try {
      // Verify OTP
      const verifyResult = await verifyOTP({
        email: otpEmail,
        otp_code: otpCode,
        purpose: otpPurpose
      });

      if (!verifyResult.success) {
        return { error: { message: verifyResult.error } };
      }

      // Handle different purposes
      switch (otpPurpose) {
        case 'signup':
          // For signup, mark user as verified
          if (tempUserId) {
            await supabase
              .from('profiles')
              .update({ is_verified: true })
              .eq('user_id', tempUserId);
          }
          
          toast({
            title: "Account Verified",
            description: "Your account has been successfully verified. You can now sign in.",
          });
          break;

        case 'login':
          // Complete login by signing in again
          // This will be handled by the calling component
          break;

        case 'password_reset':
          // For password reset, redirect to reset form
          // This will be handled by the calling component
          break;
      }

      clearOTPState();
      return { error: null };
    } catch (error: any) {
      return { error };
    }
  };

  const signInWithGoogle = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
        }
      });

      if (error) {
        toast({
          title: "Google Sign In Error",
          description: error.message,
          variant: "destructive",
        });
        return { error };
      }

      return { data, error: null };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      toast({
        title: "Google Sign In Error",
        description: errorMessage,
        variant: "destructive",
      });
      return { error: { message: errorMessage } };
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setProfile(null);
      setUserRole(null);
      clearOTPState();
      
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out.",
      });
    } finally {
      setLoading(false);
    }
  };

  const isAuthorized = (allowedRoles: string[]): boolean => {
    if (!userRole) return false;
    return allowedRoles.includes(userRole);
  };

  const value = {
    user,
    session,
    profile,
    userRole,
    loading,
    otpRequired,
    otpPurpose,
    otpEmail,
    tempUserId,
    signIn,
    signUp,
    signOut,
    resetPassword,
    verifyOTPAndComplete,
    isAuthorized,
    signInWithGoogle,
    clearOTPState,
  };

  return <AuthWithOTPContext.Provider value={value}>{children}</AuthWithOTPContext.Provider>;
};

export const useAuthWithOTP = () => {
  const context = useContext(AuthWithOTPContext);
  if (context === undefined) {
    throw new Error('useAuthWithOTP must be used within an AuthWithOTPProvider');
  }
  return context;
};
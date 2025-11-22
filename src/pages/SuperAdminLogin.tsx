import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthWithOTP } from "@/hooks/useAuthWithOTP";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { CustomOTPVerification } from "@/components/CustomOTPVerification";

const PAGE_TITLE = "Super Admin Login | eHomes";
const META_DESC = "Secure super admin login to access the eHomes platform control dashboard.";

export default function SuperAdminLogin() {
  const navigate = useNavigate();
  const { signIn, signOut, user, otpRequired, otpEmail, verifyOTPAndComplete, clearOTPState } = useAuthWithOTP();
  const { toast } = useToast();
  const [email, setEmail] = useState("admin@ehomesng.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  console.log('SuperAdminLogin: Component rendered', { otpRequired, user });

  useEffect(() => {
    document.title = PAGE_TITLE;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", META_DESC);
  }, []);

  useEffect(() => {
    const verifyAndRoute = async () => {
      if (!user) return;

      // Primary: context role
      if (user?.role === "super_admin") {
        navigate("/dashboard/admin", { replace: true });
        return;
      }

      // Fallback 1: user metadata role from session
      const metaRole = (user as any)?.user_metadata?.role as string | undefined;
      if (metaRole === "super_admin") {
        navigate("/dashboard/admin", { replace: true });
        return;
      }

      // Fallback 2: definitive DB check via RPC
      const { data: isSuper } = await supabase.rpc("is_super_admin");
      if (isSuper) {
        navigate("/dashboard/admin", { replace: true });
        return;
      }

      if (user?.role) {
        toast({
          title: "Access Denied",
          description: "Invalid Super Admin credentials. Please try again.",
          variant: "destructive",
        });
        // End non-super sessions only after all checks fail
        signOut();
      }
    };
    verifyAndRoute();
  }, [user, navigate, toast, signOut]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Store credentials temporarily for OTP verification
    sessionStorage.setItem('tempLoginData', JSON.stringify({ email: email.trim(), password }));
    
    const { error } = await signIn(email.trim(), password);
    setLoading(false);

    if (error) {
      sessionStorage.removeItem('tempLoginData');
      toast({
        title: "Login Failed",
        description: error.message || "Invalid Super Admin credentials. Please try again.",
        variant: "destructive",
      });
      return;
    }

    // If OTP is required, the UI will show the OTP verification component
    // If not, success path is handled by the auth state effect
  };

  const handleOTPSuccess = (user: any) => {
    // OTP verification successful, auth state will update automatically
    console.log('OTP verified for user:', user);
  };

  return (
    <main className="min-h-screen bg-background">
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-primary">Super Admin Login</h1>
            <p className="text-muted-foreground mt-2">
              {otpRequired 
                ? "Verify your identity with OTP" 
                : "Sign in to access the eHomes Super Admin Dashboard"
              }
            </p>
          </div>

          <Card className="shadow-sm">
            <CardContent className="p-6">
              {otpRequired ? (
                <div className="space-y-4">
                  <CustomOTPVerification
                    email={otpEmail || ""}
                    purpose="login"
                    onSuccess={handleOTPSuccess}
                    onBack={() => {
                      clearOTPState();
                      sessionStorage.removeItem('tempLoginData');
                    }}
                  />
                </div>
              ) : (
                <>
                  <form onSubmit={handleSubmit} className="space-y-4" aria-label="Super Admin Login Form">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        autoComplete="username"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@ehomesng.com"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        required
                      />
                    </div>

                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Signing in..." : "Sign In"}
                    </Button>

                    <p className="text-xs text-muted-foreground mt-2 text-center">
                      🔒 OTP verification will be sent to your email for secure login
                    </p>
                  </form>

                  <div className="mt-6 text-center text-sm text-muted-foreground">
                    <p className="mb-2">
                      Configure custom SMTP settings in{" "}
                      <a href="/admin/email-settings" className="text-primary hover:underline">
                        Admin Email Settings
                      </a>
                    </p>
                    <a 
                      href="/create-super-admin" 
                      className="text-primary hover:underline inline-block"
                    >
                      Create Super Admin User →
                    </a>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
      <link rel="canonical" href={window.location.origin + "/super-admin-login"} />
    </main>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateSuperAdmin } from "@/hooks/useCreateSuperAdmin";
import { Shield } from "lucide-react";

export function CreateSuperAdminButton() {
  const [showForm, setShowForm] = useState(false);
  const [email, setEmail] = useState("superadmin@ehomes.com");
  const [password, setPassword] = useState("SuperAdmin@12345");
  const [fullName, setFullName] = useState("Super Administrator");
  
  const { createSuperAdmin, loading } = useCreateSuperAdmin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await createSuperAdmin({
      email: email.trim(),
      password,
      full_name: fullName.trim()
    });

    if (result.success) {
      setShowForm(false);
      // Reset form
      setEmail("superadmin@ehomes.com");
      setPassword("SuperAdmin@12345");
      setFullName("Super Administrator");
    }
  };

  if (showForm) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Create Super Admin
          </CardTitle>
          <CardDescription>
            Create the default Super Admin account for eHomes platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Email</Label>
              <Input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="superadmin@ehomes.com"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="SuperAdmin@12345"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="admin-name">Full Name</Label>
              <Input
                id="admin-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Super Administrator"
                required
              />
            </div>
            
            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Creating..." : "Create Super Admin"}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowForm(false)}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Button
      onClick={() => setShowForm(true)}
      className="flex items-center gap-2"
      variant="outline"
    >
      <Shield className="h-4 w-4" />
      Create Super Admin User
    </Button>
  );
}
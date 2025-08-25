import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";

const UserInsurance = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Insurance & Security</h1>
        <p className="text-muted-foreground">Manage your insurance policies and security services</p>
      </div>

      <Card>
        <CardContent className="text-center py-12">
          <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No insurance policies</h3>
          <p className="text-muted-foreground mb-4">
            Protect your property with our comprehensive insurance plans
          </p>
          <Button onClick={() => navigate('/dashboard/user/insurance/plans')}>Browse Insurance Plans</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserInsurance;
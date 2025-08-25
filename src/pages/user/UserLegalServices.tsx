import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Scale } from "lucide-react";
import { useNavigate } from "react-router-dom";

const UserLegalServices = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Legal Services</h1>
        <p className="text-muted-foreground">Legal document preparation and property verification</p>
      </div>

      <Card>
        <CardContent className="text-center py-12">
          <Scale className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Legal Services Available</h3>
          <p className="text-muted-foreground mb-4">
            Get help with property documents and legal verification
          </p>
          <Button onClick={() => navigate('/dashboard/user/legal/request')}>Request Legal Service</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserLegalServices;
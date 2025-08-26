import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Truck, Plus, AlertCircle } from "lucide-react";

export default function LogisticsFleetManagement() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Fleet Management</h1>
          <p className="text-muted-foreground">Manage your vehicles (Tier 1: Up to 2 vehicles)</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Vehicle
        </Button>
      </div>

      {/* Tier Limits Info */}
      <Card className="border-amber-200 bg-amber-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-amber-800">
            <AlertCircle className="h-5 w-5" />
            Tier 1 Vehicle Limits
          </CardTitle>
        </CardHeader>
        <CardContent className="text-amber-700">
          <p className="mb-2">
            As a Tier 1 logistics provider, you can register up to 2 vehicles. 
          </p>
          <p className="text-sm">
            Upgrade to Tier 2 to register up to 5 vehicles and unlock more benefits.
          </p>
        </CardContent>
      </Card>

      {/* Empty State */}
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Truck className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Vehicles Added</h3>
          <p className="text-muted-foreground mb-4 max-w-md">
            Start by adding your first vehicle. You'll need basic vehicle information to get started.
          </p>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Vehicle
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building, Plus, Eye, MessageSquare, Edit } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Property {
  id: string;
  title: string;
  price: number;
  availability: string;
  location?: string;
  images?: string[];
}

interface PropertiesGridProps {
  role: "agent" | "developer";
  properties: Property[];
  title?: string;
}

export const PropertiesGrid = ({ role, properties, title }: PropertiesGridProps) => {
  const navigate = useNavigate();

  const displayTitle = title || (role === 'agent' ? 'Recent Properties' : 'Recent Contracts');

  return (
    <Card className="border-0 shadow-soft">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-foreground">{displayTitle}</h2>
            <p className="text-muted-foreground">
              {role === 'agent' ? 'Your latest property listings' : 'Your latest financing deals'}
            </p>
          </div>
          <Button 
            size="sm" 
            className="bg-primary hover:bg-primary-dark"
            onClick={() => navigate(`/dashboard/${role}/add-property`)}
          >
            <Plus className="h-4 w-4 mr-2" />
            {role === 'agent' ? 'Add Property' : 'New Contract'}
          </Button>
        </div>

        {properties.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {properties.slice(0, 6).map((property) => (
              <Card 
                key={property.id} 
                className="border shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-0.5 group"
              >
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {/* Property Image Placeholder */}
                    <div className="aspect-video bg-gradient-to-br from-primary/5 to-accent/5 rounded-lg flex items-center justify-center">
                      <Building className="h-8 w-8 text-primary/40" />
                    </div>
                    
                    {/* Property Info */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge 
                          variant={property.availability === 'available' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {property.availability || 'pending'}
                        </Badge>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0"
                            onClick={() => navigate(`/dashboard/${role}/properties/${property.id}`)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0"
                            onClick={() => navigate(`/dashboard/${role}/properties/edit/${property.id}`)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="font-semibold text-sm line-clamp-1">{property.title}</h3>
                        {property.location && (
                          <p className="text-xs text-muted-foreground line-clamp-1">{property.location}</p>
                        )}
                        <p className="text-lg font-bold text-primary">
                          ₦{property.price?.toLocaleString() || 'TBD'}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2">
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          0 views
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" />
                          0 inquiries
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
              <Building className="h-10 w-10 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {role === 'agent' ? 'No properties yet' : 'No contracts yet'}
            </h3>
            <p className="text-muted-foreground mb-6">
              {role === 'agent' ? 'Add your first property to get started' : 'Create your first financing contract'}
            </p>
            <Button onClick={() => navigate(`/dashboard/${role}/add-property`)}>
              <Plus className="h-4 w-4 mr-2" />
              {role === 'agent' ? 'Add Property' : 'New Contract'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
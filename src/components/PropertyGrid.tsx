import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Building, 
  MapPin, 
  Eye, 
  MessageSquare, 
  Calendar,
  Edit3,
  MoreHorizontal,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  type: string;
  status: "available" | "rented" | "sold" | "pending";
  image?: string;
  views: number;
  inquiries: number;
  listedDate: Date;
}

interface PropertyGridProps {
  properties?: Property[];
  onEdit?: (property: Property) => void;
  onView?: (property: Property) => void;
  onAddProperty?: () => void;
}

const mockProperties: Property[] = [
  {
    id: "1",
    title: "Luxury 3-Bedroom Apartment",
    price: 5500000,
    location: "Victoria Island, Lagos",
    type: "Apartment",
    status: "available",
    views: 234,
    inquiries: 12,
    listedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
  },
  {
    id: "2", 
    title: "Modern 4-Bedroom Duplex",
    price: 8200000,
    location: "Lekki Phase 1, Lagos",
    type: "Duplex", 
    status: "pending",
    views: 156,
    inquiries: 8,
    listedDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000)
  },
  {
    id: "3",
    title: "Executive 2-Bedroom Flat",
    price: 3500000,
    location: "Ikeja GRA, Lagos",
    type: "Apartment",
    status: "rented",
    views: 89,
    inquiries: 4,
    listedDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)
  }
];

export const PropertyGrid = ({ 
  properties = mockProperties,
  onEdit,
  onView,
  onAddProperty 
}: PropertyGridProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      available: "bg-emerald-100 text-emerald-800 border-emerald-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200", 
      rented: "bg-blue-100 text-blue-800 border-blue-200",
      sold: "bg-purple-100 text-purple-800 border-purple-200"
    };
    
    return (
      <Badge variant="outline" className={cn("text-xs", variants[status as keyof typeof variants])}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (properties.length === 0) {
    return (
      <Card className="border-0 shadow-soft">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <Building className="h-10 w-10 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No properties listed yet</h3>
          <p className="text-muted-foreground mb-6 max-w-sm">
            Start building your portfolio by adding your first property listing
          </p>
          <Button onClick={onAddProperty} className="bg-primary hover:bg-primary-dark">
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Property
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <Card 
          key={property.id}
          className="group border-0 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 overflow-hidden"
        >
          {/* Property Image */}
          <div className="relative h-48 bg-gradient-to-br from-primary/10 to-accent/10">
            {property.image ? (
              <img 
                src={property.image} 
                alt={property.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Building className="h-16 w-16 text-primary/30" />
              </div>
            )}
            
            <div className="absolute top-3 left-3">
              {getStatusBadge(property.status)}
            </div>
            
            <div className="absolute top-3 right-3">
              <Button 
                variant="ghost" 
                size="sm"
                className="bg-white/80 backdrop-blur-sm hover:bg-white/90"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <CardContent className="p-4 space-y-3">
            {/* Property Details */}
            <div>
              <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                {property.title}
              </h3>
              <div className="flex items-center gap-1 text-muted-foreground text-sm">
                <MapPin className="h-4 w-4" />
                <span>{property.location}</span>
              </div>
            </div>

            {/* Price */}
            <div className="text-2xl font-bold text-primary">
              {formatCurrency(property.price)}
            </div>

            {/* Stats */}
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                <span>{property.views} views</span>
              </div>
              <div className="flex items-center gap-1">
                <MessageSquare className="h-4 w-4" />
                <span>{property.inquiries} inquiries</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>Listed {formatDate(property.listedDate)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <Button 
                onClick={() => onEdit?.(property)}
                variant="outline" 
                size="sm"
                className="flex-1 hover:bg-primary hover:text-white"
              >
                <Edit3 className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button 
                onClick={() => onView?.(property)}
                variant="ghost"
                size="sm"
                className="flex-1 hover:bg-primary/5"
              >
                View Details
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Add Property Card */}
      <Card 
        className="group border-2 border-dashed border-primary/30 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 cursor-pointer"
        onClick={onAddProperty}
      >
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
            <Plus className="h-8 w-8 text-primary" />
          </div>
          <h3 className="font-semibold text-primary group-hover:text-primary-dark">
            Add New Property
          </h3>
          <p className="text-muted-foreground text-sm mt-1">
            List another property
          </p>
        </CardContent>
      </Card>
    </div>
  );
};